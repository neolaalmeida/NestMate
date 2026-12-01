const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    category: {
      type: String,
      enum: [
        "Food",
        "Groceries",
        "Dining",
        "Utilities",
        "Other",
      ],
      default: "Food",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Expense", expenseSchema);
