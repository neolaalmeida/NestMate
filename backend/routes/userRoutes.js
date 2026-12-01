const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const {
  getProfile,
  updatePreferences,
  toggleFavorite,
} = require("../controllers/userController");

const router = express.Router();

router.get("/profile", authMiddleware, getProfile);

router.put(
  "/preferences",
  authMiddleware,
  updatePreferences
);

router.post(
  "/favorites/:mealId",
  authMiddleware,
  toggleFavorite
);

module.exports = router;