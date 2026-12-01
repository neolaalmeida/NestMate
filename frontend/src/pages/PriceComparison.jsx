import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function PriceComparison() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [zipCode, setZipCode] = useState("");

  const loadComparison = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/price-comparison", {
        params: zipCode ? { zipCode } : {},
      });
      setData(response.data);
    } catch (err) {
      setData(null);
      setError(
        err.response?.data?.message ||
        "Unable to load grocery prices."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComparison();
    // Initial load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const money = (value) =>
    value == null ? "—" : `$${Number(value).toFixed(2)}`;

  const completeTotals = data?.totals?.filter(
    (store) => store.missingItems === 0
  ) || [];

  const highestTotal = completeTotals.length
    ? Math.max(...completeTotals.map((s) => s.total))
    : null;

  const savings =
    highestTotal != null && data?.cheapestTotal != null
      ? highestTotal - data.cheapestTotal
      : null;

  return (
    <div className="meal-page">
      <div className="meal-container">
        <button
          className="back-button"
          onClick={() => navigate("/groceries")}
        >
          ← Back to Groceries
        </button>

        <div className="meal-header">
          <div>
            <p className="eyebrow">SMART SHOPPING</p>
            <h1>Compare Grocery Prices</h1>
            <p>
              Compare your saved grocery list across
              Walmart, Target and Kroger.
            </p>
          </div>
        </div>

        {data?.weekStart && (
          <p className="price-week-label">
            Comparing groceries for week of {data.weekStart}
          </p>
        )}

        <form
          className="price-zip-form"
          onSubmit={(e) => {
            e.preventDefault();
            loadComparison();
          }}
        >
          <label htmlFor="price-zip">US ZIP Code</label>
          <input
            id="price-zip"
            type="text"
            inputMode="numeric"
            maxLength={5}
            pattern="[0-9]{5}"
            placeholder="Enter ZIP code"
            value={zipCode}
            onChange={(e) =>
              setZipCode(e.target.value.replace(/\D/g, ""))
            }
          />
          <button
            className="primary-dashboard-button"
            type="submit"
            disabled={loading}
          >
            Compare Prices
          </button>
        </form>

        {loading && (
          <p className="price-feedback">Comparing grocery prices...</p>
        )}

        {error && (
          <section className="dashboard-card">
            <p className="price-error">{error}</p>
            <button
              className="primary-dashboard-button"
              onClick={() => navigate("/meals")}
            >
              Choose Meals
            </button>
          </section>
        )}

        {!loading && data && (
          <>
            <div className="price-source-notice">
              <strong>Demonstration prices</strong>
              <p>
                These are illustrative prices, not live
                store quotes. ZIP code does not change
                the demonstration prices.
              </p>
            </div>

            <div className="price-store-grid">
              {data.totals.map((store) => (
                <article
                  key={store.store}
                  className={`price-store-card ${
                    store.store === data.cheapestStore
                      ? "price-store-best"
                      : ""
                  }`}
                >
                  <span className="price-store-name">{store.store}</span>
                  <strong className="price-store-total">
                    {money(store.total)}
                  </strong>
                  <span className="price-store-meta">
                    {store.matchedItems} matched · {store.missingItems} missing
                  </span>
                  {store.store === data.cheapestStore && (
                    <span className="price-best-label">
                      Lowest complete basket
                    </span>
                  )}
                </article>
              ))}
            </div>

            <section className="dashboard-card price-table-card">
              <h2>Item-by-item comparison</h2>

              <div className="price-table-scroll">
                <table className="price-table">
                  <thead>
                    <tr>
                      <th>Grocery item</th>
                      {data.stores.map((store) => (
                        <th key={store}>{store}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item, index) => {
                      const validPrices = item.prices
                        ? Object.values(item.prices)
                        : [];
                      const lowest = validPrices.length
                        ? Math.min(...validPrices)
                        : null;

                      return (
                        <tr key={`${item.name}-${index}`}>
                          <td>
                            <strong>{item.name}</strong>
                            <small>Reference count: {item.quantity}</small>
                          </td>
                          {data.stores.map((store) => {
                            const price = item.prices?.[store];
                            return (
                              <td
                                key={store}
                                className={
                                  price != null && price === lowest
                                    ? "price-cell-lowest"
                                    : ""
                                }
                              >
                                {money(price)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="dashboard-card price-summary">
              <h2>Shopping Summary</h2>
              {data.cheapestStore ? (
                <>
                  <p>
                    Lowest complete basket:
                    <strong> {data.cheapestStore}</strong>
                  </p>
                  <p>
                    Estimated total:
                    <strong> {money(data.cheapestTotal)}</strong>
                  </p>
                  {savings != null && (
                    <p>
                      Difference from highest complete basket:
                      <strong> {money(savings)}</strong>
                    </p>
                  )}
                </>
              ) : (
                <p>No complete basket is available in the demonstration dataset.</p>
              )}
              <p className="price-disclaimer">{data.disclaimer}</p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default PriceComparison;
