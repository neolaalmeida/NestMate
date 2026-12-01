const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const {
  getRecipes,
  getRecipeDetails,
} = require("../controllers/recipeDetailsController");

const router = express.Router();
router.use(authMiddleware);
router.get("/", getRecipes);
router.get("/:id", getRecipeDetails);

module.exports = router;
