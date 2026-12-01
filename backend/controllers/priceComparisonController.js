const GroceryList = require("../models/GroceryList");
const {
  comparePrices,
} = require("../services/groceryPriceService");

exports.getPriceComparison = async (req, res) => {
  try {
    const groceryList = await GroceryList.findOne({
      user: req.user._id,
    });

    if (!groceryList || !groceryList.items.length) {
      return res.status(404).json({
        message:
          "No saved grocery list found. " +
          "Generate groceries from your meal plan first.",
      });
    }

    const comparison = comparePrices(groceryList.items);

    res.json({
      ...comparison,
      groceryListId: groceryList._id,
      weekStart: groceryList.weekStart || null,
      grocerySource: groceryList.source,
      zipCode: req.query.zipCode || null,
    });
  } catch (error) {
    console.error("Price comparison error:", error);

    res.status(500).json({
      message: "Could not compare grocery prices",
    });
  }
};
