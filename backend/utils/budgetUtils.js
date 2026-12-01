const Expense = require("../models/Expense");

// Monday 00:00 UTC through next Monday 00:00 UTC
function getCurrentWeekRange() {
  const now = new Date();
  const start = new Date(now);

  const daysSinceMonday = (now.getUTCDay() + 6) % 7;

  start.setUTCDate(now.getUTCDate() - daysSinceMonday);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 7);

  return { start, end };
}

async function getWeeklyExpenses(userId) {
  const { start, end } = getCurrentWeekRange();

  return Expense.find({
    user: userId,
    createdAt: {
      $gte: start,
      $lt: end,
    },
  }).sort({ createdAt: -1 });
}

module.exports = {
  getCurrentWeekRange,
  getWeeklyExpenses,
};
