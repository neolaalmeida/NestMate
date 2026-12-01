import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Onboarding() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    dietType: "",
    allergies: "",
    cuisines: "",
    weeklyBudget: "",
    cookingTime: "30",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.put("/users/preferences", {
        dietType: form.dietType,
        allergies: form.allergies
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        cuisines: form.cuisines
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        weeklyBudget: Number(form.weeklyBudget),
        cookingTime: Number(form.cookingTime),
      });

      navigate("/dashboard");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Could not save preferences"
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="logo">
          🪺 <span>NestMate</span>
          <span className="heart">♥</span>
        </div>

        <h2>Tell us about you</h2>

        <p className="subtitle">
          This helps NestMate personalize your meals and budget.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Diet type e.g. Vegetarian"
            value={form.dietType}
            onChange={(e) =>
              setForm({ ...form, dietType: e.target.value })
            }
          />

          <input
            placeholder="Allergies e.g. peanuts, dairy"
            value={form.allergies}
            onChange={(e) =>
              setForm({ ...form, allergies: e.target.value })
            }
          />

          <input
            placeholder="Favorite cuisines e.g. Indian, Mediterranean"
            value={form.cuisines}
            onChange={(e) =>
              setForm({ ...form, cuisines: e.target.value })
            }
          />

          <input
            type="number"
            placeholder="Weekly grocery budget"
            value={form.weeklyBudget}
            onChange={(e) =>
              setForm({ ...form, weeklyBudget: e.target.value })
            }
          />

          <input
            type="number"
            placeholder="Preferred cooking time in minutes"
            value={form.cookingTime}
            onChange={(e) =>
              setForm({ ...form, cookingTime: e.target.value })
            }
          />

          <button
            className="primary-button"
            type="submit"
          >
            Save Preferences
          </button>
        </form>
      </div>
    </div>
  );
}

export default Onboarding;
