const mongoose = require("mongoose");

const mealPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    meals: [
      {
        mealId: Number,
        name: String,
        cuisine: String,
        dietType: String,
        ingredients: [String],
        estimatedCost: Number,
        cookingTime: Number,
      },
    ],

    estimatedTotal: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MealPlan", mealPlanSchema);
