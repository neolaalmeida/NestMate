import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm NestMate, your personal living assistant. " +
        "Ask me about meal ideas, groceries, or your budget!",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestions = [
    "What should I cook tonight?",
    "What is my remaining budget?",
    "What groceries do I need?",
    "Suggest quick vegetarian meals",
  ];

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      try {
        const response = await api.get("/chat-history");

        if (active && response.data.messages.length > 0) {
          setMessages(
            response.data.messages.map((item) => ({
              role: item.role,
              content: item.content,
            }))
          );
        }
      } catch (error) {
        console.error("Could not load chat history:", error);
      }
    };

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (question) => {
    const text = String(question || "").trim();

    if (!text || loading) return;

    setMessages((current) => [
      ...current,
      { role: "user", content: text },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await api.post("/ai/chat", {
        message: text,
      });

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.data.reply,
        },
      ]);
    } catch (error) {
      console.error("Ask NestMate error:", error);

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't process that request. " +
            "Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = async () => {
    if (!window.confirm("Clear your saved chat history?")) {
      return;
    }

    try {
      await api.delete("/chat-history");

      setMessages([
        {
          role: "assistant",
          content:
            "Hi! I'm NestMate, your personal living assistant. " +
            "Ask me about meal ideas, groceries, or your budget!",
        },
      ]);
    } catch (error) {
      console.error(error);
      alert("Could not clear chat history.");
    }
  };

  return (
    <div className="ask-page">
      <div className="ask-container">
        <header className="ask-header">
          <button
            className="back-button"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>

          <div className="ask-heading">
            <div className="ask-avatar">✨</div>

            <div>
              <h1>Ask NestMate</h1>
              <p>Your personalized living assistant</p>
              <p className="ask-model-status">
                <span className="status-dot" />
                Local AI assistant
              </p>
            </div>
          </div>

          <button
            type="button"
            className="clear-chat-button"
            onClick={clearChat}
          >
            Clear Chat
          </button>
        </header>

        <div className="ask-chat-card">
          <div className="ask-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`ask-message ${message.role}`}
              >
                {message.role === "assistant" && (
                  <div className="message-avatar">🪺</div>
                )}

                <div className="message-bubble">
                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="ask-message assistant">
                <div className="message-avatar">🪺</div>
                <div className="message-bubble">
                  NestMate is thinking... This may take a few seconds.
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="ask-suggestions">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form
            className="ask-input-form"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              placeholder="Ask NestMate anything..."
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </form>
        </div>

        <p className="ask-disclaimer">
          NestMate provides planning suggestions.
          Always verify food allergies and estimated costs.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;