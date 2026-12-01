const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/users",
  require("./routes/userRoutes")
);

app.use(
  "/api/recommendations",
  require("./routes/recommendationRoutes")
);

app.use(
  "/api/meal-plans",
  require("./routes/mealPlanRoutes")
);

app.use(
  "/api/expenses",
  require("./routes/expenseRoutes")
);

app.use(
  "/api/receipts",
  require("./routes/receiptRoutes")
);

app.use(
  "/api/ai",
  require("./routes/aiRoutes")
);

app.use(
  "/api/chat-history",
  require("./routes/chatHistoryRoutes")
);

app.use(
  "/api/groceries",
  require("./routes/groceryRoutes")
);

app.use(
  "/api/price-comparison",
  require("./routes/priceComparisonRoutes")
);

app.use("/api/calendar", require("./routes/calendarRoutes"));
app.use("/api/recipes", require("./routes/recipeDetailsRoutes"));

app.get("/", (req, res) => {
  res.send("NestMate API is running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});