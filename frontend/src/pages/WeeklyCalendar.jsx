import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";

const TYPES = ["breakfast", "lunch", "dinner"];
const dateKey = (date) => date.toISOString().slice(0, 10);

function mondayOf(date) {
  const value = new Date(date);
  const offset = (value.getUTCDay() + 6) % 7;
  value.setUTCDate(value.getUTCDate() - offset);
  value.setUTCHours(0, 0, 0, 0);
  return value;
}

function WeeklyCalendar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedRecipeId = searchParams.get("recipeId");
  const [weekStart, setWeekStart] = useState(dateKey(mondayOf(new Date())));
  const [recipes, setRecipes] = useState([]);
  const [entries, setEntries] = useState([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [recipeResponse, calendarResponse] = await Promise.all([
          api.get("/recipes"),
          api.get("/calendar", { params: { weekStart } }),
        ]);

        if (!active) return;
        setRecipes(recipeResponse.data.recipes);
        setEntries(calendarResponse.data.calendar.entries || []);
      } catch (error) {
        if (active) setMessage("Could not load calendar.");
      }
    };

    load();
    return () => { active = false; };
  }, [weekStart]);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${weekStart}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    return date;
  });

  const setMeal = (date, mealType, recipeId) => {
    const filtered = entries.filter(
      (entry) => !(entry.date === date && entry.mealType === mealType)
    );

    if (recipeId) {
      const recipe = recipes.find((item) => String(item.id) === recipeId);
      filtered.push({ date, mealType, recipeId, recipeName: recipe?.name || "" });
    }

    setEntries(filtered);
  };

  const addSelectedRecipe = (date, mealType) => {
    if (!selectedRecipeId) return;
    setMeal(date, mealType, selectedRecipeId);
  };

  const save = async () => {
    setSaving(true);
    setMessage("");

    try {
      await api.put("/calendar", { weekStart, entries });
      setMessage("Weekly calendar saved!");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save calendar.");
    } finally {
      setSaving(false);
    }
  };

  const changeWeek = (offset) => {
    const date = new Date(`${weekStart}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + offset * 7);
    setWeekStart(dateKey(date));
    setMessage("");
  };

  return (
    <div className="meal-page">
      <div className="meal-container">
        <button className="back-button" onClick={() => navigate("/dashboard")}>← Dashboard</button>

        <div className="meal-header">
          <div>
            <p className="eyebrow">WEEKLY PLANNING</p>
            <h1>Meal Calendar</h1>
            <p>Plan breakfast, lunch and dinner for each day.</p>
          </div>
        </div>

        <div className="calendar-toolbar">
          <button onClick={() => changeWeek(-1)}>← Previous</button>
          <strong>Week of {weekStart}</strong>
          <button onClick={() => changeWeek(1)}>Next →</button>
        </div>

        {selectedRecipeId && (
          <p className="calendar-selection-notice">
            Recipe selected! Choose a day and meal slot below
            to add it to your weekly calendar.
          </p>
        )}

        <div className="calendar-grid">
          {days.map((day) => {
            const date = dateKey(day);
            return (
              <section className="dashboard-card" key={date}>
                <h3>{day.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })}</h3>
                <p>{date}</p>

                {TYPES.map((type) => {
                  const selected = entries.find(
                    (entry) => entry.date === date && entry.mealType === type
                  );

                  return (
                    <label className="calendar-slot" key={type}>
                      <span>{type}</span>
                      <select
                        value={selected?.recipeId || ""}
                        onChange={(e) => setMeal(date, type, e.target.value)}
                      >
                        <option value="">Choose a recipe</option>
                        {recipes.map((recipe) => (
                          <option key={recipe.id} value={String(recipe.id)}>{recipe.name}</option>
                        ))}
                      </select>
                      {selectedRecipeId && (
                        <button
                          type="button"
                          className="calendar-grocery-button"
                          onClick={() => addSelectedRecipe(date, type)}
                        >
                          Add Selected Recipe
                        </button>
                      )}
                    </label>
                  );
                })}
              </section>
            );
          })}
        </div>

        {message && <p className="calendar-message">{message}</p>}

        <button className="primary-dashboard-button" disabled={saving} onClick={save}>
          {saving ? "Saving..." : "Save Weekly Calendar"}
        </button>

        <button
          type="button"
          className="calendar-grocery-button"
          onClick={() => navigate("/groceries")}
        >
          View Weekly Grocery List
        </button>
      </div>
    </div>
  );
}

export default WeeklyCalendar;

// Recipe assignment requires the user to choose a day and meal slot.
