const WeeklyMealCalendar = require("../models/WeeklyMealCalendar");
const GroceryList = require("../models/GroceryList");
const { generateGroceryItems } = require("../services/groceryGenerator");
const meals = require("../data/meals");

const TYPES = ["breakfast", "lunch", "dinner"];

const validDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

exports.getCalendar = async (req, res) => {
  try {
    const { weekStart } = req.query;

    if (!validDate(weekStart)) {
      return res.status(400).json({ message: "Valid weekStart is required" });
    }

    const calendar = await WeeklyMealCalendar.findOne({
      user: req.user._id,
      weekStart,
    });

    res.json({ calendar: calendar || { weekStart, entries: [] } });
  } catch (error) {
    res.status(500).json({ message: "Could not load calendar" });
  }
};

exports.saveCalendar = async (req, res) => {
  try {
    const { weekStart, entries } = req.body;

    if (!validDate(weekStart) || !Array.isArray(entries)) {
      return res.status(400).json({ message: "Invalid calendar data" });
    }

    const start = new Date(`${weekStart}T00:00:00Z`);

    if (start.getUTCDay() !== 1 || entries.length > 21) {
      return res.status(400).json({
        message: "Calendar must start Monday and contain at most 21 meals",
      });
    }

    const seen = new Set();
    const validated = [];

    for (const entry of entries) {
      if (!validDate(entry.date) || !TYPES.includes(entry.mealType)) {
        return res.status(400).json({ message: "Invalid calendar entry" });
      }

      const offset = Math.round(
        (new Date(`${entry.date}T00:00:00Z`) - start) / 86400000
      );

      if (offset < 0 || offset > 6) {
        return res.status(400).json({ message: "Meal date is outside selected week" });
      }

      const slot = `${entry.date}:${entry.mealType}`;
      if (seen.has(slot)) {
        return res.status(400).json({ message: "Duplicate meal slot" });
      }
      seen.add(slot);

      const recipe = meals.find(
        (meal) => String(meal.id) === String(entry.recipeId)
      );

      if (!recipe) {
        return res.status(400).json({ message: "Unknown recipe" });
      }

      validated.push({
        date: entry.date,
        mealType: entry.mealType,
        recipeId: String(recipe.id),
        recipeName: recipe.name,
        estimatedCost: recipe.estimatedCost,
      });
    }

    const calendar = await WeeklyMealCalendar.findOneAndUpdate(
      { user: req.user._id, weekStart },
      { $set: { entries: validated } },
      { new: true, upsert: true, runValidators: true }
    );

    // Resolve each scheduled recipe from the catalog.
    // Repeated recipes count as separate planned meals.
    const scheduledRecipes = validated.map((entry) =>
      meals.find(
        (meal) =>
          String(meal.id) === String(entry.recipeId)
      )
    );

    const groceryItems =
      generateGroceryItems(scheduledRecipes);

    const estimatedTotal = scheduledRecipes.reduce(
      (sum, recipe) =>
        sum + Number(recipe.estimatedCost || 0),
      0
    );

    // Keep previously checked items where possible.
    const existingList = await GroceryList.findOne({
      user: req.user._id,
    });

    const checkedNames = new Set(
      existingList?.weekStart === weekStart
        ? existingList.items
            .filter((item) => item.checked)
            .map((item) => `${item.name}|${item.unit || ""}`)
        : []
    );

    const updatedItems = groceryItems.map((item) => ({
      ...item,
      checked: checkedNames.has(
        `${item.name}|${item.unit || ""}`
      ),
    }));

    await GroceryList.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          weekStart,
          source: "calendar",
          items: updatedItems,
          estimatedTotal: Number(estimatedTotal.toFixed(2)),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.json({ message: "Calendar saved", calendar });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not save calendar" });
  }
};
