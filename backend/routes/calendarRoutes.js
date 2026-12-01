const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const controller = require("../controllers/calendarController");

const router = express.Router();
router.use(authMiddleware);
router.get("/", controller.getCalendar);
router.put("/", controller.saveCalendar);

module.exports = router;
