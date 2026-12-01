const STORES = ["Walmart", "Target", "Kroger"];

// Demonstration prices in USD per reference package.
// These are illustrative, NOT live retailer prices.
const DEMO_PRICES = {
  rice: { Walmart: 4.25, Target: 4.79, Kroger: 4.49 },
  tomato: { Walmart: 2.49, Target: 2.99, Kroger: 2.29 },
  tomatoes: { Walmart: 2.49, Target: 2.99, Kroger: 2.29 },
  chickpeas: { Walmart: 1.29, Target: 1.49, Kroger: 1.19 },
  spinach: { Walmart: 2.19, Target: 2.49, Kroger: 2.39 },
  milk: { Walmart: 3.49, Target: 3.79, Kroger: 3.59 },
  onion: { Walmart: 1.29, Target: 1.49, Kroger: 1.19 },
  garlic: { Walmart: 0.79, Target: 0.99, Kroger: 0.89 },
  lentils: { Walmart: 2.29, Target: 2.59, Kroger: 2.39 },
  cucumber: { Walmart: 0.89, Target: 1.09, Kroger: 0.99 },
  yogurt: { Walmart: 3.19, Target: 3.49, Kroger: 3.29 },
  tortilla: { Walmart: 2.49, Target: 2.79, Kroger: 2.69 },
  hummus: { Walmart: 3.29, Target: 3.59, Kroger: 3.39 },
  lettuce: { Walmart: 1.79, Target: 1.99, Kroger: 1.89 },
  paneer: { Walmart: 4.99, Target: 5.49, Kroger: 5.29 },
  broccoli: { Walmart: 1.89, Target: 2.19, Kroger: 1.99 },
  carrot: { Walmart: 1.19, Target: 1.39, Kroger: 1.29 },
  "bell pepper": { Walmart: 1.49, Target: 1.69, Kroger: 1.59 },
  "soy sauce": { Walmart: 2.19, Target: 2.49, Kroger: 2.29 },
  pasta: { Walmart: 1.49, Target: 1.79, Kroger: 1.69 },
  cheese: { Walmart: 3.49, Target: 3.79, Kroger: 3.59 },
  feta: { Walmart: 3.99, Target: 4.29, Kroger: 4.19 },
  olives: { Walmart: 2.99, Target: 3.29, Kroger: 3.19 },
};

function comparePrices(groceryItems) {
  const items = groceryItems.map((item) => {
    const key = String(item.name || "").trim().toLowerCase();
    const quantity = Math.max(1, Math.floor(Number(item.count) || 1));
    const prices = DEMO_PRICES[key] || null;

    return {
      name: item.name,
      quantity,
      prices: prices
        ? Object.fromEntries(
            STORES.map((store) => [
              store,
              Number((prices[store] * quantity).toFixed(2)),
            ])
          )
        : null,
      available: Boolean(prices),
    };
  });

  const totals = STORES.map((store) => {
    const availableItems = items.filter(
      (item) => item.prices?.[store] !== undefined
    );

    const total = availableItems.reduce(
      (sum, item) => sum + item.prices[store],
      0
    );

    return {
      store,
      total: Number(total.toFixed(2)),
      matchedItems: availableItems.length,
      missingItems: items.length - availableItems.length,
    };
  });

  const completeStores = totals.filter(
    (store) => store.missingItems === 0
  );

  const cheapest = completeStores.length
    ? completeStores.reduce((best, current) =>
        current.total < best.total ? current : best
      )
    : null;

  return {
    source: "demo",
    currency: "USD",
    stores: STORES,
    items,
    totals,
    cheapestStore: cheapest?.store || null,
    cheapestTotal: cheapest?.total ?? null,
    disclaimer:
      "Illustrative demonstration prices only. " +
      "Not live retailer quotes. Product sizes and " +
      "shopping quantities are not yet standardized.",
  };
}

module.exports = { comparePrices };
