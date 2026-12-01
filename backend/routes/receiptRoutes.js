const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const { scanReceipt } = require("../controllers/receiptController");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        file.mimetype
      )
    ) {
      return callback(new Error("Unsupported image type"));
    }

    callback(null, true);
  },
});

router.post(
  "/scan",
  authMiddleware,
  upload.single("receipt"),
  scanReceipt
);

module.exports = router;
