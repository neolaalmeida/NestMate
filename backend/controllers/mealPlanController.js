const MealPlan = require("../models/MealPlan");
const mealsDataset = require("../data/meals");

// Save selected meals
exports.saveMealPlan = async (req, res) => {
  try {
    const mealIds = req.body.mealIds;

    if (
      !Array.isArray(mealIds) ||
      mealIds.length === 0 ||
      !mealIds.every(Number.isInteger)
    ) {
      return res.status(400).json({
        message: "Select valid meals first",
      });
    }

    const uniqueIds = [...new Set(mealIds)];

    const selectedMeals = uniqueIds.map((id) =>
      mealsDataset.find((meal) => meal.id === id)
    );

    if (selectedMeals.some((meal) => !meal)) {
      return res.status(400).json({
        message: "One or more meals are invalid",
      });
    }

    const estimatedTotal = selectedMeals.reduce(
      (sum, meal) => sum + meal.estimatedCost,
      0
    );

    // Keep one active meal plan per user
    const plan = await MealPlan.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        meals: selectedMeals.map((meal) => ({
          mealId: meal.id,
          name: meal.name,
          cuisine: meal.cuisine,
          dietType: meal.dietType,
          ingredients: meal.ingredients,
          estimatedCost: meal.estimatedCost,
          cookingTime: meal.cookingTime,
        })),
        estimatedTotal: Number(estimatedTotal.toFixed(2)),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.json({
      message: "Meal plan saved successfully",
      plan,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not save meal plan",
    });
  }
};

// Get logged-in user's meal plan
exports.getMealPlan = async (req, res) => {
  try {
    const plan = await MealPlan.findOne({
      user: req.user._id,
    });

    res.json({
      plan: plan || null,
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not load meal plan",
    });
  }
};
