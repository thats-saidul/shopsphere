import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ClipboardList,
  History,
  Info,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TicketPercent,
  Truck,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useCoupons } from "../context/CouponContext";

// The three big cards (like a store's "About us" menu)
const cards = [
  {
    title: "Why choose ShopSphere",
    text: "Hand-picked products in every category, honest prices and a discount on most items.",
    icon: Sparkles,
    gradient: "from-primary to-orange-500",
  },
  {
    title: "Order protection",
    text: "Track every order live, cancel before it ships and pay with cash on delivery.",
    icon: ShieldCheck,
    gradient: "from-sky-500 to-blue-700",
  },
  {
    title: "Coupons & deals",
    text: "Use live coupon codes at checkout and save even more on top of product discounts.",
    icon: TicketPercent,
    gradient: "from-fuchsia-500 to-violet-700",
  },
];

// The strip at the bottom of the panel
const promises = [
  {
    title: "Trusted products",
    text: "Every product has ratings from real buyers",
    icon: BadgeCheck,
  },
  {
    title: "Live order tracking",
    text: "See each step from packing to your door",
    icon: Truck,
  },
  {
    title: "Easy shopping",
    text: "Wishlist, recently viewed and smart suggestions",
    icon: ShoppingBag,
  },
];

const quickLinks = [
  { to: "/products", label: "Browse products", icon: Package },
  { to: "/orders", label: "Track my orders", icon: ClipboardList },
  { to: "/recently-viewed", label: "Recently viewed", icon: History },
];

// "About ShopSphere" in the top bar.
// Mouse over → the info panel opens. Mouse out → it closes.
// On phones (no mouse) a tap opens and closes it.
function AboutMenu() {
  const { products } = useProducts();
  const { liveCoupons } = useCoupons();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  const categoryCount = new Set(products.map((p) => p.category)).size;

  // Small delays, so the panel doesn't flash when the mouse only passes by
  const openSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), 120);
  };

  const closeSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 180);
  };

  const close = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };

  // Close when the page changes
  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Stop the timer when the menu goes away
  useEffect(() => () => clearTimeout(timer.current), []);

  // Esc closes the panel
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div
      onMouseEnter={openSoon}
      onMouseLeave={closeSoon}
      className="h-16 flex items-center"
    >
      {/* The button in the top bar */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={openSoon}
        aria-expanded={open}
        aria-haspopup="true"
        className={`h-16 flex items-center gap-1.5 px-2 border-b-2 text-sm font-medium transition ${
          open
            ? "border-primary text-dark dark:text-white"
            : "border-transparent text-muted hover:text-dark dark:hover:text-white"
        }`}
      >
        <Info size={18} className="md:hidden" />
        <span className="hidden md:inline">About ShopSphere</span>
        <ChevronDown
          size={16}
          className={`hidden md:block transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <>
          {/* Dims the page under the panel. Clicking it closes the panel */}
          <div
            onClick={close}
            onMouseEnter={closeSoon}
            className="fixed inset-x-0 bottom-0 top-16 md:left-64 bg-black/30 z-20"
          />

          {/* The panel (full width under the top bar) */}
          <div
            onMouseEnter={openSoon}
            className="fixed inset-x-0 top-16 md:left-64 z-30 bg-white border-b border-line shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <div className="p-5 md:p-8 grid lg:grid-cols-[1fr_300px] gap-8">
              {/* Three cards */}
              <div className="grid sm:grid-cols-3 gap-5">
                {cards.map(({ title, text, icon: Icon, gradient }) => (
                  <div key={title} className="group">
                    {/* Picture made with colors + an icon */}
                    <div
                      className={`relative h-32 rounded-xl overflow-hidden bg-linear-to-br ${gradient}`}
                    >
                      <span className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/20" />
                      <span className="absolute -bottom-8 -left-4 w-28 h-28 rounded-full bg-white/10" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="p-4 rounded-2xl bg-white/90 text-dark shadow-lg transition-transform duration-300 group-hover:scale-110">
                          <Icon size={30} />
                        </div>
                      </div>
                    </div>
                    <h3 className="mt-3 font-semibold">{title}</h3>
                    <p className="mt-1 text-sm text-muted leading-relaxed">
                      {text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Right side: numbers + quick links */}
              <div className="lg:border-l lg:border-line lg:pl-8">
                <h3 className="font-semibold text-lg">ShopSphere at a glance</h3>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-page rounded-lg py-2">
                    <p className="text-xl font-bold">{products.length}</p>
                    <p className="text-xs text-muted">Products</p>
                  </div>
                  <div className="bg-page rounded-lg py-2">
                    <p className="text-xl font-bold">{categoryCount}</p>
                    <p className="text-xs text-muted">Categories</p>
                  </div>
                  <div className="bg-page rounded-lg py-2">
                    <p className="text-xl font-bold">{liveCoupons.length}</p>
                    <p className="text-xs text-muted">Live coupons</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1">
                  {quickLinks.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={close}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-page transition group"
                    >
                      <Icon size={16} className="text-muted" />
                      <span className="flex-1">{label}</span>
                      <ArrowRight
                        size={15}
                        className="text-muted transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  ))}
                </div>

                <p className="mt-4 text-xs text-muted leading-relaxed">
                  ShopSphere is a demo online shop built with React, Tailwind
                  CSS and the FakeStore API.
                </p>
              </div>
            </div>

            {/* Bottom strip */}
            <div className="bg-dark text-white">
              <div className="px-5 md:px-8 py-5 grid sm:grid-cols-3 gap-5">
                {promises.map(({ title, text, icon: Icon }) => (
                  <div key={title} className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-primary text-dark shrink-0">
                      <Icon size={20} />
                    </div>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="text-sm text-white/70">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AboutMenu;