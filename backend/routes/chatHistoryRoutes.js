const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const {
  getHistory,
  clearHistory,
} = require("../controllers/chatHistoryController");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getHistory);
router.delete("/", clearHistory);

module.exports = router;
