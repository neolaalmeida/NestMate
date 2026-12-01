const meals = require("../data/meals");

exports.getRecipes = (req, res) => {
  res.json({
    recipes: meals.map((meal) => ({
      id: meal.id,
      name: meal.name,
      cuisine: meal.cuisine,
      dietType: meal.dietType,
      cookingTime: meal.cookingTime,
      estimatedCost: meal.estimatedCost,
      ingredients: meal.ingredients || [],
    })),
  });
};

exports.getRecipeDetails = (req, res) => {
  const recipe = meals.find(
    (meal) => String(meal.id) === req.params.id
  );

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  const ingredientDetails = (recipe.ingredients || []).map((name) => ({
    quantity: recipe.ingredientQuantities?.[name] ?? 1,
    unit: recipe.ingredientUnits?.[name] ?? "item",
    name,
  }));

  const inferredAllergens = [];
  if ((recipe.ingredients || []).some((item) => ["milk", "cheese", "feta", "yogurt", "paneer", "hummus"].includes(item))) {
    inferredAllergens.push("dairy");
  }

  res.json({
    recipe: {
      ...recipe,
      ingredients: ingredientDetails,
      servings: recipe.servings ?? 2,
      instructions: recipe.instructions ?? [
        "Prepare and measure all ingredients.",
        "Cook according to the recipe's main ingredient until tender.",
        "Season to taste and serve warm.",
      ],
      allergens: recipe.allergens ?? inferredAllergens,
    },
  });
};
