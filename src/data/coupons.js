// type "percent": value is a % off the cart total
// type "flat":    value is a fixed $ amount off
// minOrder:       the cart (after product discounts) must be at least this much
const coupons = [
  {
    code: "SAVE10",
    type: "percent",
    value: 10,
    minOrder: 0,
    description: "10% off on any order",
  },
  {
    code: "SHOP20",
    type: "percent",
    value: 20,
    minOrder: 100,
    description: "20% off on orders over $100",
  },
  {
    code: "FLAT15",
    type: "flat",
    value: 15,
    minOrder: 75,
    description: "$15 off on orders over $75",
  },
];

export default coupons;