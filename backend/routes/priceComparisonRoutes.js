const express = require("express");
const authMiddleware =
  require("../middleware/authMiddleware");

const {
  getPriceComparison,
} = require("../controllers/priceComparisonController");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  getPriceComparison
);

module.exports = router;
