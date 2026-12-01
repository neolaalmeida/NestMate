const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const {
  saveMealPlan,
  getMealPlan,
} = require("../controllers/mealPlanController");

const router = express.Router();

router.get("/", authMiddleware, getMealPlan);

router.post("/", authMiddleware, saveMealPlan);

module.exports = router;
