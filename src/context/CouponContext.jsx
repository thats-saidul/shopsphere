import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import useLocalStorage from "../hooks/useLocalStorage";
import defaultCoupons from "../data/coupons";

const CouponContext = createContext();

// The first time, the shop starts with the coupons from data/coupons.js
const starterCoupons = defaultCoupons.map((c, i) => ({
  id: i + 1,
  active: true,
  expiresAt: "",
  ...c,
}));

// " save 10 " → "SAVE10"
export const cleanCode = (code = "") =>
  code.trim().toUpperCase().replace(/\s+/g, "");

// Turned off by the admin, or past its expiry date?
export const isExpired = (coupon) =>
  Boolean(coupon.expiresAt) &&
  new Date(`${coupon.expiresAt}T23:59:59`) < new Date();

export const isCouponLive = (coupon) => coupon.active && !isExpired(coupon);

// "20% off on orders over $100" (used when the admin leaves the description empty)
export const describeCoupon = ({ type, value, minOrder }) => {
  const amount = type === "flat" ? `$${value} off` : `${value}% off`;
  return Number(minOrder) > 0
    ? `${amount} on orders over $${minOrder}`
    : `${amount} on any order`;
};

export function CouponProvider({ children }) {
  // Coupons belong to the shop (the same for every user). null = never changed
  const [saved, setCoupons] = useLocalStorage("coupons", null);
  const coupons = saved ?? starterCoupons;

  // Only the coupons customers can use right now
  const liveCoupons = coupons.filter(isCouponLive);

  // Finds a usable coupon. undefined = no such code, turned off or expired
  const findCoupon = (code) =>
    liveCoupons.find((c) => c.code === cleanCode(code));

  // Form data → saved shape
  const toShape = (data) => {
    const shape = {
      code: cleanCode(data.code),
      type: data.type === "flat" ? "flat" : "percent",
      value: Number(data.value) || 0,
      minOrder: Number(data.minOrder) || 0,
      expiresAt: data.expiresAt || "",
    };
    return {
      ...shape,
      description: data.description?.trim() || describeCoupon(shape),
    };
  };

  const codeTaken = (code, exceptId = null) =>
    coupons.some((c) => c.code === cleanCode(code) && c.id !== exceptId);

  // ---------- CREATE ----------
  const addCoupon = (data) => {
    if (codeTaken(data.code)) {
      toast.error("This coupon code already exists");
      return false;
    }

    const coupon = {
      id: Math.max(0, ...coupons.map((c) => c.id)) + 1,
      active: true,
      createdAt: new Date().toISOString(), // used by the "new coupon" notification
      ...toShape(data),
    };

    setCoupons([coupon, ...coupons]); // newest first
    toast.success(`Coupon ${coupon.code} created`);
    return true;
  };

  // ---------- UPDATE ----------
  const updateCoupon = (id, data) => {
    if (codeTaken(data.code, id)) {
      toast.error("This coupon code already exists");
      return false;
    }

    setCoupons(
      coupons.map((c) => (c.id === id ? { ...c, ...toShape(data) } : c))
    );
    toast.success("Coupon updated");
    return true;
  };

  // ---------- ON / OFF ----------
  const toggleCoupon = (id) => {
    const target = coupons.find((c) => c.id === id);
    if (!target) return;

    setCoupons(
      coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
    toast.success(`${target.code} turned ${target.active ? "off" : "on"}`);
  };

  // ---------- DELETE ----------
  const deleteCoupon = (id) => {
    setCoupons(coupons.filter((c) => c.id !== id));
    toast.success("Coupon deleted");
  };

  return (
    <CouponContext.Provider
      value={{
        coupons,
        liveCoupons,
        findCoupon,
        addCoupon,
        updateCoupon,
        toggleCoupon,
        deleteCoupon,
      }}
    >
      {children}
    </CouponContext.Provider>
  );
}

export const useCoupons = () => useContext(CouponContext);