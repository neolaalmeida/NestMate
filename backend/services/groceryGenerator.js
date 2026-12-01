function normalizeIngredient(ingredient) {
  if (typeof ingredient === "string") {
    return {
      name: ingredient.trim().toLowerCase(),
      quantity: null,
      unit: "",
    };
  }

  return {
    name: String(ingredient?.name || "")
      .trim()
      .toLowerCase(),
    quantity: Number(ingredient?.quantity),
    unit: String(ingredient?.unit || "")
      .trim()
      .toLowerCase(),
  };
}

function generateGroceryItems(recipes) {
  const grouped = new Map();

  for (const recipe of recipes) {
    for (const raw of recipe?.ingredients || []) {
      const ingredient = normalizeIngredient(raw);

      if (!ingredient.name) continue;

      const hasQuantity =
        Number.isFinite(ingredient.quantity) &&
        ingredient.quantity > 0;

      const key = hasQuantity
        ? `${ingredient.name}|${ingredient.unit}`
        : `${ingredient.name}|unspecified`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          name: ingredient.name,
          count: 0,
          checked: false,
          quantity: hasQuantity ? 0 : null,
          unit: hasQuantity ? ingredient.unit : "",
        });
      }

      const item = grouped.get(key);
      item.count += 1;

      if (hasQuantity) {
        item.quantity += ingredient.quantity;
      }
    }
  }

  return [...grouped.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

module.exports = { generateGroceryItems };
