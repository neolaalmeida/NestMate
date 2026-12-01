import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function GroceryPlanner() {
  const navigate = useNavigate();

  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadGroceries = async () => {
      try {
        const response = await api.get("/groceries");

        if (!active) return;
        setList(response.data.list);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Could not load groceries"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadGroceries();

    return () => {
      active = false;
    };
  }, []);

  const generateList = async () => {
    setSaving(true);
    setError("");

    try {
      const response = await api.post("/groceries/generate");
      setList(response.data.list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not generate groceries"
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleItem = async (item) => {
    const previousList = list;

    setList((current) => ({
      ...current,
      items: current.items.map((entry) =>
        entry.name === item.name
          ? { ...entry, checked: !entry.checked }
          : entry
      ),
    }));

    try {
      const response = await api.patch("/groceries/item", {
        name: item.name,
        checked: !item.checked,
      });

      setList(response.data.list);
    } catch (err) {
      setList(previousList);
      setError("Could not update grocery item");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading groceries...
      </div>
    );
  }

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
            <p className="eyebrow">WEEKLY SHOPPING</p>
            <h1>Your Grocery List</h1>
            <p>Generated from your saved meal plan.</p>
          </div>

          <button
            className="primary-dashboard-button"
            style={{ width: "auto" }}
            onClick={generateList}
            disabled={saving}
          >
            {saving ? "Generating..." : "Generate from Meal Plan"}
          </button>
        </div>

        {error && (
          <p style={{ color: "#d76970" }}>{error}</p>
        )}

        {!list || list.items.length === 0 ? (
          <section className="dashboard-card">
            <p>No saved grocery list yet.</p>
            <p>Save a meal plan, then generate your groceries.</p>
            <button
              className="primary-dashboard-button"
              onClick={() => navigate("/meals")}
            >
              Choose Meals
            </button>
          </section>
        ) : (
          <>
            <section className="dashboard-card">
              <p className="card-label">GROCERY SUMMARY</p>

              {list.source === "calendar" && list.weekStart && (
                <p className="grocery-week-label">
                  Weekly meal plan: {list.weekStart}
                </p>
              )}

              <h2>
                {list.items.filter((item) => item.checked).length}
                {" / "}
                {list.items.length} items completed
              </h2>

              <p>
                Estimated meal cost: $
                {Number(list.estimatedTotal || 0).toFixed(2)}
              </p>

              <button
                type="button"
                className="primary-dashboard-button"
                onClick={() => navigate("/compare-prices")}
              >
                Compare Store Prices
              </button>
            </section>

            <section className="dashboard-card grocery-list-card">
              <p className="card-label">GROCERY ITEMS</p>

              {list.items.map((item) => (
                <label
                  className="grocery-item"
                  key={item.name}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleItem(item)}
                  />

                  <span
                    style={{
                      textDecoration: item.checked
                        ? "line-through"
                        : "none",
                    }}
                  >
                    {item.name}
                    {item.count > 1 && ` × ${item.count}`}
                  </span>
                </label>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default GroceryPlanner;
