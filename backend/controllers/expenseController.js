const Expense = require("../models/Expense");
const {
  getWeeklyExpenses,
  getCurrentWeekRange,
} = require("../utils/budgetUtils");

exports.getExpenses = async (req, res) => {
  try {
    const expenses = await getWeeklyExpenses(req.user._id);

    res.json({ expenses });
  } catch (error) {
    res.status(500).json({
      message: "Could not load expenses",
    });
  }
};

exports.addExpense = async (req, res) => {
  try {
    const { title, amount, category } = req.body;
    const numericAmount = Number(amount);

    if (
      typeof title !== "string" ||
      title.trim().length === 0 ||
      title.trim().length > 100 ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      numericAmount > 100000
    ) {
      return res.status(400).json({
        message: "Please enter a valid expense name and amount.",
      });
    }

    const allowedCategories = [
      "Food",
      "Groceries",
      "Dining",
      "Utilities",
      "Other",
    ];

    if (
      category !== undefined &&
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        message: "Invalid expense category.",
      });
    }

    const expense = await Expense.create({
      user: req.user._id,
      title: title.trim(),
      amount: numericAmount,
      category: category || "Food",
    });

    res.status(201).json({
      message: "Expense saved",
      expense,
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not save expense",
    });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.json({ message: "Expense deleted" });
  } catch (error) {
    res.status(400).json({
      message: "Could not delete expense",
    });
  }
};

exports.clearWeeklyExpenses = async (req, res) => {
  try {
    const { start, end } = getCurrentWeekRange();

    const result = await Expense.deleteMany({
      user: req.user._id,
      createdAt: {
        $gte: start,
        $lt: end,
      },
    });

    res.json({
      message: "Current week's expenses cleared",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Clear expenses error:", error);

    res.status(500).json({
      message: "Could not clear weekly expenses",
    });
  }
};
