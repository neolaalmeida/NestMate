const mongoose = require("mongoose");

const groceryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    count: {
      type: Number,
      default: 1,
      min: 1,
    },
    checked: {
      type: Boolean,
      default: false,
    },
    quantity: {
      type: Number,
      default: null,
    },
    unit: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const groceryListSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: {
      type: [groceryItemSchema],
      default: [],
    },
    estimatedTotal: {
      type: Number,
      default: 0,
    },
    weekStart: {
      type: String,
      default: null,
    },
    source: {
      type: String,
      enum: ["meal-plan", "calendar"],
      default: "meal-plan",
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.GroceryList ||
  mongoose.model("GroceryList", groceryListSchema);
