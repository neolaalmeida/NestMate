const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const {
  getExpenses,
  addExpense,
  deleteExpense,
  clearWeeklyExpenses,
} = require("../controllers/expenseController");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getExpenses);
router.post("/", addExpense);
router.delete("/week", clearWeeklyExpenses);
router.delete("/:id", deleteExpense);

module.exports = router;
