import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileResponse, expensesResponse] = await Promise.all([
          api.get("/users/profile"),
          api.get("/expenses"),
        ]);

        setUser(profileResponse.data);
        setExpenses(expensesResponse.data.expenses);
      } catch (error) {
        console.error(error);
        localStorage.removeItem("token");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading NestMate...</div>;
  }

  if (!user) return null;

  const preferences = user.preferences || {};
  const weeklyBudget = Number(preferences.weeklyBudget) || 0;

  const totalSpent = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const remaining = weeklyBudget - totalSpent;

  const spendingPercentage =
    weeklyBudget > 0
      ? Math.min(100, (totalSpent / weeklyBudget) * 100)
      : 0;

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-logo">
          🪺 NestMate<span>♥</span>
        </div>

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </header>

      <main className="dashboard-container">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR NESTMATE DASHBOARD</p>

            <h1>
              Welcome back, {user.name} 👋
            </h1>

            <p>
              Let's plan smarter meals and keep your week on budget.
            </p>
          </div>

          <button
            className="ask-ai-button"
            onClick={() => navigate("/ask")}
          >
            ✨ Ask NestMate
          </button>
        </section>

        <section className="preference-strip">
          <span>🥗 {preferences.dietType || "No diet selected"}</span>

          <span>
            🍴{" "}
            {preferences.cuisines?.length
              ? preferences.cuisines.join(" • ")
              : "No cuisines selected"}
          </span>

          <span>
            ⏱ {preferences.cookingTime || 30} min cooking
          </span>
        </section>

        <section className="dashboard-grid">
          <article className="dashboard-card budget-card">
            <div className="card-heading">
              <div>
                <p className="card-label">WEEKLY BUDGET</p>
                <h2>${weeklyBudget.toFixed(2)}</h2>
              </div>

              <div className="card-icon blue-icon">💰</div>
            </div>

            <div className="budget-bar">
              <div
                className="budget-progress"
                style={{ width: `${spendingPercentage}%` }}
              />
            </div>

            <div className="budget-details">
              <span>${totalSpent.toFixed(2)} spent</span>

              <strong
                style={{
                  color: remaining < 0 ? "#d76970" : undefined,
                }}
              >
                ${remaining.toFixed(2)} remaining
              </strong>
            </div>

            <button
              className="secondary-button"
              onClick={() => navigate("/budget")}
            >
              View Budget
            </button>
          </article>

          <article className="dashboard-card">
            <div className="card-heading">
              <div>
                <p className="card-label">MEAL PLAN</p>
                <h2>This Week</h2>
              </div>

              <div className="card-icon pink-icon">🍽️</div>
            </div>

            <div className="empty-state">
              <span>🥘</span>
              <p>No meal plan generated yet.</p>
            </div>

            <button
              className="primary-dashboard-button"
              onClick={() => navigate("/meals")}
            >
              Generate Meal Plan
            </button>
          </article>

          <article className="dashboard-card">
            <div className="card-heading">
              <div>
                <p className="card-label">GROCERIES</p>
                <h2>Shopping List</h2>
              </div>

              <div className="card-icon blue-icon">🛒</div>
            </div>

            <div className="empty-state">
              <span>📝</span>
              <p>Your grocery list will appear here.</p>
            </div>

            <button
              className="secondary-button"
              onClick={() => navigate("/groceries")}
            >
              Open Groceries
            </button>
          </article>

          <article className="dashboard-card ai-card">
            <div className="card-heading">
              <div>
                <p className="card-label">AI ASSISTANT</p>
                <h2>Ask NestMate</h2>
              </div>

              <div className="card-icon pink-icon">✨</div>
            </div>

            <p className="ai-description">
              Ask about meals, groceries, your budget, or get
              personalized recommendations.
            </p>

            <div className="suggestion">
              “Plan vegetarian dinners under $
              {preferences.weeklyBudget || 70}.”
            </div>

            <button
              className="primary-dashboard-button"
              onClick={() => navigate("/ask")}
            >
              Start Chat
            </button>
          </article>
        </section>

        <section className="quick-section">
          <h2>Quick Actions</h2>

          <div className="quick-actions">
            <button onClick={() => navigate("/meals")}>
              <span>🍽️</span>
              Meal Planner
            </button>

            <button onClick={() => navigate("/groceries")}>
              <span>🛒</span>
              Groceries
            </button>

            <button onClick={() => navigate("/budget")}>
              <span>💳</span>
              Budget
            </button>

            <button onClick={() => navigate("/ask")}>
              <span>✨</span>
              Ask NestMate
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;