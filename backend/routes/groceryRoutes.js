const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const {
  getGroceryList,
  generateGroceryList,
  updateGroceryItem,
} = require("../controllers/groceryController");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getGroceryList);
router.post("/generate", generateGroceryList);
router.patch("/item", updateGroceryItem);

module.exports = router;
