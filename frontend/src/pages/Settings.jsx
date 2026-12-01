import { useEffect, useState } from "react";
import api from "../services/api";

function Settings() {
  const [form, setForm] = useState({
    dietType: "",
    allergies: "",
    cuisines: "",
    weeklyBudget: "0",
    cookingTime: "30",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadPreferences = async () => {
      try {
        const response = await api.get("/users/profile");
        const preferences = response.data.preferences || {};

        if (!active) return;

        setForm({
          dietType: preferences.dietType || "",
          allergies: (preferences.allergies || []).join(", "),
          cuisines: (preferences.cuisines || []).join(", "),
          weeklyBudget: String(preferences.weeklyBudget ?? 0),
          cookingTime: String(preferences.cookingTime ?? 30),
        });
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load preferences.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPreferences();
    return () => {
      active = false;
    };
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const savePreferences = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.put("/users/preferences", {
        dietType: form.dietType,
        allergies: form.allergies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        cuisines: form.cuisines
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        weeklyBudget: Number(form.weeklyBudget),
        cookingTime: Number(form.cookingTime),
      });

      setMessage("Your preferences have been saved.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save preferences.");
    } finally {
      setSaving(false);
    }
  };

  const resetPreferences = async () => {
    const confirmed = window.confirm(
      "Reset your diet, allergies, cuisines, budget and cooking time? Your saved expenses and meal plans will not be deleted."
    );

    if (!confirmed) return;

    const defaults = {
      dietType: "",
      allergies: [],
      cuisines: [],
      weeklyBudget: 0,
      cookingTime: 30,
    };

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.put("/users/preferences", defaults);

      setForm((current) => ({
        ...current,
        dietType: "",
        allergies: "",
        cuisines: "",
        weeklyBudget: "0",
        cookingTime: "30",
      }));

      setMessage("Your preferences have been reset.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset preferences.");
    } finally {
      setSaving(false);
    }
  };

  const resetBudget = async () => {
    if (!window.confirm("Reset your weekly budget to $0?")) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.put("/users/preferences", {
        dietType: form.dietType,
        allergies: form.allergies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        cuisines: form.cuisines
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        weeklyBudget: 0,
        cookingTime: Number(form.cookingTime),
      });

      setForm((current) => ({ ...current, weeklyBudget: "0" }));
      setMessage("Weekly budget reset to $0.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset budget.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading settings...</div>;
  }

  return (
    <div className="meal-page">
      <div className="meal-container settings-container">
        <div className="meal-header">
          <div>
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h1>Settings</h1>
            <p>Customize your diet, allergies, cuisines and budget.</p>
          </div>
        </div>

        <form className="dashboard-card settings-form" onSubmit={savePreferences}>
          {error && <p className="settings-error">{error}</p>}
          {message && <p className="settings-message">{message}</p>}

          <label>
            Diet type
            <input
              name="dietType"
              value={form.dietType}
              onChange={updateField}
              placeholder="e.g. Vegetarian"
            />
          </label>

          <label>
            Allergies (comma-separated)
            <input
              name="allergies"
              value={form.allergies}
              onChange={updateField}
              placeholder="e.g. peanuts, shellfish"
            />
          </label>

          <label>
            Cuisines (comma-separated)
            <input
              name="cuisines"
              value={form.cuisines}
              onChange={updateField}
              placeholder="e.g. Indian, Italian"
            />
          </label>

          <label>
            Weekly budget
            <input
              name="weeklyBudget"
              type="number"
              min="0"
              step="0.01"
              value={form.weeklyBudget}
              onChange={updateField}
            />
          </label>

          <label>
            Cooking time (minutes)
            <input
              name="cookingTime"
              type="number"
              min="1"
              value={form.cookingTime}
              onChange={updateField}
            />
          </label>

          <button
            type="submit"
            className="primary-dashboard-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Preferences"}
          </button>

          <button
            type="button"
            className="settings-reset-button"
            onClick={resetPreferences}
            disabled={saving}
          >
            Reset Preferences
          </button>

          <button
            type="button"
            className="settings-reset-button"
            onClick={resetBudget}
            disabled={saving}
          >
            Reset Weekly Budget
          </button>
        </form>
      </div>
    </div>
  );
}

export default Settings;
