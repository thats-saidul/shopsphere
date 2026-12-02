import { getDiscount } from "./pricing";

// Picks products the user will probably like.
// It learns which categories the user cares about from:
//   - recently viewed products (the newest view counts the most)
//   - wishlist products
//   - cart products
// Then it ranks the other products by: interest in their category, rating, discount.
//
// Returns { items, personalized, topCategory }
// personalized = false → no history yet, so the best rated products are shown
export const getRecommendations = ({
  products,
  viewedIds = [],
  wishlistIds = [],
  cartIds = [],
  limit = 8,
}) => {
  const byId = new Map(products.map((p) => [p.id, p]));
  const interest = {}; // category → score

  const addInterest = (ids, weight) => {
    ids.forEach((id, index) => {
      const product = byId.get(id);
      if (!product) return; // the product was deleted
      interest[product.category] =
        (interest[product.category] ?? 0) + weight(index);
    });
  };

  addInterest(viewedIds, (i) => Math.max(1, 5 - i)); // newest 5, then 4, 3, 2, 1, 1...
  addInterest(wishlistIds, () => 4);
  addInterest(cartIds, () => 3);

  // Products the user has already seen or is buying are not recommended again
  const hidden = new Set([...viewedIds, ...cartIds]);

  const items = products
    .filter((p) => !hidden.has(p.id))
    .map((p) => ({
      product: p,
      score:
        (interest[p.category] ?? 0) * 10 + // interest matters the most
        (p.rating?.rate ?? 0) * 2 + // then the rating
        getDiscount(p) / 10, // a small bonus for a bigger discount
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ product }) => product);

  // The category with the highest score (shown in the section subtitle)
  const topCategory =
    Object.entries(interest).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return { items, personalized: topCategory !== null, topCategory };
};