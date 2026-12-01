const Tesseract = require("tesseract.js");

exports.scanReceipt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a receipt image",
      });
    }

    const result = await Tesseract.recognize(
      req.file.buffer,
      "eng"
    );

    const text = result.data.text || "";

    const amounts = [...text.matchAll(
      /(?:\$|USD\s*)?(\d{1,5}[.,]\d{2})\b/g
    )].map((match) =>
      Number(match[1].replace(",", "."))
    );

    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const totalLine = lines.findLast((line) =>
      /\b(grand total|amount due|total)\b/i.test(line) &&
      !/\bsubtotal\b/i.test(line)
    );

    const totalMatch = totalLine?.match(
      /(\d{1,5}[.,]\d{2})\b/
    );

    res.json({
      rawText: text,
      merchantSuggestion: lines[0] || "",
      totalSuggestion: totalMatch
        ? Number(totalMatch[1].replace(",", "."))
        : null,
      detectedAmounts: amounts,
      message: "Review extracted details before saving",
    });
  } catch (error) {
    console.error("OCR error:", error);

    res.status(500).json({
      message: "Could not process receipt",
    });
  }
};
