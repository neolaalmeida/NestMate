const GroceryList = require("../models/GroceryList");
const MealPlan = require("../models/MealPlan");

function generateItems(meals) {
  const counts = new Map();

  for (const meal of meals) {
    for (const ingredient of meal.ingredients || []) {
      const name = String(ingredient).trim().toLowerCase();
      if (!name) continue;

      counts.set(name, (counts.get(name) || 0) + 1);
    }
  }

  return [...counts.entries()].map(([name, count]) => ({
    name,
    count,
    checked: false,
  }));
}

exports.getGroceryList = async (req, res) => {
  try {
    const list = await GroceryList.findOne({
      user: req.user._id,
    });

    res.json({ list: list || null });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not load grocery list",
    });
  }
};

exports.generateGroceryList = async (req, res) => {
  try {
    const plan = await MealPlan.findOne({
      user: req.user._id,
    });

    if (!plan || !plan.meals.length) {
      return res.status(400).json({
        message: "Save a meal plan first",
      });
    }

    const items = generateItems(plan.meals);

    const list = await GroceryList.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          items,
          estimatedTotal: plan.estimatedTotal,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.json({
      message: "Grocery list generated",
      list,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not generate grocery list",
    });
  }
};

exports.updateGroceryItem = async (req, res) => {
  try {
    const name = String(req.body.name || "")
      .trim()
      .toLowerCase();

    if (!name || typeof req.body.checked !== "boolean") {
      return res.status(400).json({
        message: "Valid item name and checked status required",
      });
    }

    const list = await GroceryList.findOne({
      user: req.user._id,
    });

    if (!list) {
      return res.status(404).json({
        message: "Grocery list not found",
      });
    }

    const item = list.items.find(
      (entry) => entry.name === name
    );

    if (!item) {
      return res.status(404).json({
        message: "Grocery item not found",
      });
    }

    item.checked = req.body.checked;
    await list.save();

    res.json({ list });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Could not update grocery item",
    });
  }
};
