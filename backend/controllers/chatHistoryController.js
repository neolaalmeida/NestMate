const ChatMessage = require("../models/ChatMessage");

exports.getHistory = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ messages: messages.reverse() });
  } catch (error) {
    console.error("Chat history error:", error);
    res.status(500).json({
      message: "Could not load chat history",
    });
  }
};

exports.clearHistory = async (req, res) => {
  try {
    await ChatMessage.deleteMany({
      user: req.user._id,
    });

    res.json({
      message: "Chat history cleared",
    });
  } catch (error) {
    console.error("Clear history error:", error);
    res.status(500).json({
      message: "Could not clear chat history",
    });
  }
};
