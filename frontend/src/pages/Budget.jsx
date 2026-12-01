import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Budget() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [receiptResult, setReceiptResult] = useState(null);
  const [scanning, setScanning] = useState(false);

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/users/profile");
        setUser(response.data);

        const expensesResponse = await api.get("/expenses");
        setExpenses(expensesResponse.data.expenses);
      } catch (error) {
        console.error(error);
        navigate("/");
      }
    };

    loadProfile();
  }, [navigate]);

  const scanReceipt = async (file) => {
    if (!file) return;

    setScanning(true);
    setReceiptResult(null);

    try {
      const data = new FormData();
      data.append("receipt", file);

      const response = await api.post(
        "/receipts/scan",
        data
      );

      setReceiptResult(response.data);

      setForm((current) => ({
        ...current,
        title: response.data.merchantSuggestion || current.title,
        amount:
          response.data.totalSuggestion != null
            ? String(response.data.totalSuggestion)
            : current.amount,
        category: "Groceries",
      }));
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Receipt scanning failed"
      );
    } finally {
      setScanning(false);
    }
  };

  const weeklyBudget =
    user?.preferences?.weeklyBudget || 0;

  const totalSpent = useMemo(() => {
    return expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );
  }, [expenses]);

  const remaining = weeklyBudget - totalSpent;

  const percentage =
    weeklyBudget > 0
      ? Math.min(
          100,
          (totalSpent / weeklyBudget) * 100
        )
      : 0;

  const addExpense = async (e) => {
    e.preventDefault();

    const amount = Number(form.amount);

    if (
      !form.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert("Please enter a valid expense.");
      return;
    }

    try {
      const response = await api.post("/expenses", {
        title: form.title.trim(),
        amount,
        category: form.category,
      });

      setExpenses((current) => [
        response.data.expense,
        ...current,
      ]);

      setForm({
        title: "",
        amount: "",
        category: "Food",
      });
      setReceiptResult(null);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Could not save expense"
      );
    }
  };

  const clearWeeklyExpenses = async () => {
    const confirmed = window.confirm(
      "Delete all expenses recorded this week? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      await api.delete("/expenses/week");
      setExpenses([]);
      alert("This week's expenses have been cleared.");
    } catch (error) {
      console.error(error);
      alert("Could not clear weekly expenses.");
    }
  };

  return (
    <div className="meal-page">
      <div className="meal-container">
        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Dashboard
        </button>

        <div className="meal-header">
          <div>
            <p className="eyebrow">
              WEEKLY FINANCES
            </p>

            <h1>Budget Tracker</h1>

            <p>
              Keep track of your spending and
              stay within your weekly budget.
            </p>
          </div>

          <div className="meal-budget-summary">
            <span>Weekly Budget</span>
            <strong>${weeklyBudget}</strong>
          </div>
        </div>

        <div className="budget-stat-grid">
          <div className="budget-stat-card">
            <span>Budget</span>
            <strong>
              ${weeklyBudget.toFixed(2)}
            </strong>
          </div>

          <div className="budget-stat-card">
            <span>Spent</span>
            <strong>
              ${totalSpent.toFixed(2)}
            </strong>
          </div>

          <div className="budget-stat-card">
            <span>Remaining</span>
            <strong
              className={
                remaining < 0 ? "negative-budget" : ""
              }
            >
              ${remaining.toFixed(2)}
            </strong>
          </div>
        </div>

        <section className="dashboard-card budget-overview">
          <div className="budget-overview-top">
            <span>Weekly spending</span>

            <strong>
              {percentage.toFixed(0)}%
            </strong>
          </div>

          <div className="budget-large-bar">
            <div
              className="budget-large-progress"
              style={{
                width: `${percentage}%`,
              }}
            />
          </div>

          <p>
            {weeklyBudget === 0
              ? "No weekly budget set. Go to Settings to set your budget."
              : `$${totalSpent.toFixed(2)} of $${weeklyBudget.toFixed(2)} used`}
          </p>
        </section>

        <button
          type="button"
          className="settings-reset-button"
          onClick={clearWeeklyExpenses}
        >
          Clear This Week's Expenses
        </button>

        <section className="dashboard-card receipt-upload">
          <div className="receipt-upload-section">
            <h2>Scan Grocery Receipt</h2>
            <p>
              Upload a grocery receipt to extract purchase details
              and add them to your weekly expenses.
            </p>
          </div>

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => scanReceipt(e.target.files?.[0])}
          />

          {scanning && <p>Scanning receipt...</p>}

          {receiptResult && (
            <div className="receipt-result">
              <strong>Extracted Receipt Text</strong>
              <pre>{receiptResult.rawText}</pre>
              <p>
                Please review the expense name and amount before clicking Add Expense.
              </p>
            </div>
          )}
        </section>

        <div className="budget-content-grid">
          <section className="dashboard-card">
            <p className="card-label">ADD EXPENSE</p>

            <form className="expense-form" onSubmit={addExpense}>
              <input
                placeholder="Expense name"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
              />

              <input
                type="number"
                step="0.01"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) =>
                  setForm({
                    ...form,
                    amount: e.target.value,
                  })
                }
              />

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                  })
                }
              >
                <option>Food</option>
                <option>Groceries</option>
                <option>Dining</option>
                <option>Utilities</option>
                <option>Other</option>
              </select>

              <button
                className="primary-dashboard-button"
                type="submit"
              >
                Add Expense
              </button>
            </form>
          </section>

          <section className="dashboard-card">
            <p className="card-label">RECENT EXPENSES</p>

            {expenses.map((expense) => (
              <div
                className="expense-row"
                key={expense._id}
              >
                <div>
                  <strong>{expense.title}</strong>

                  <span>{expense.category}</span>
                </div>

                <strong>
                  -${expense.amount.toFixed(2)}
                </strong>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Budget;
