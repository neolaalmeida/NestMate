import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function MealPlanner() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMeals, setSelectedMeals] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [allRecipes, setAllRecipes] = useState([]);
  const [showAllRecipes, setShowAllRecipes] = useState(false);

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        const response = await api.get(
          "/recommendations"
        );

        setData(response.data);

        const profileResponse = await api.get("/users/profile");

        setFavorites(profileResponse.data.favoriteMeals || []);
      } catch (error) {
        console.error(error);

        if (error.response?.status === 401) {
          navigate("/");
        }
      } finally {
        setLoading(false);
      }
    };

    loadRecommendations();
  }, [navigate]);

  useEffect(() => {
    api.get("/recipes")
      .then((response) => {
        setAllRecipes(response.data.recipes || []);
      })
      .catch((error) => {
        console.error("Could not load recipes:", error);
      });
  }, []);

  const toggleMeal = (meal) => {
    setSelectedMeals((current) => {
      const exists = current.some((item) => item.id === meal.id);

      if (exists) {
        return current.filter((item) => item.id !== meal.id);
      }

      return [...current, meal];
    });
  };

  const toggleFavorite = async (mealId) => {
    try {
      const response = await api.post(`/users/favorites/${mealId}`);

      setFavorites(response.data.favoriteMeals);
    } catch (error) {
      console.error("Favorite update failed:", error);
      alert("Could not update favorite recipe.");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Finding meals for you...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="dashboard-loading">
        Could not load recommendations.
      </div>
    );
  }

  const remaining =
    data.weeklyBudget - data.estimatedTotal;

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
              PERSONALIZED FOR YOU
            </p>

            <h1>Your Meal Plan</h1>

            <p>
              Based on your diet, cuisines,
              cooking time and weekly budget.
            </p>
          </div>

          <div className="meal-budget-summary">
            <span>Weekly Budget</span>

            <strong>
              ${data.weeklyBudget}
            </strong>
          </div>
        </div>

        <div className="meal-summary">

          <div>
            <span>Estimated Meal Cost</span>
            <strong>
              ${data.estimatedTotal.toFixed(2)}
            </strong>
          </div>

          <div>
            <span>Budget Remaining</span>

            <strong>
              ${remaining.toFixed(2)}
            </strong>
          </div>

          <div>
            <span>Meals Recommended</span>

            <strong>
              {data.recommendations.length}
            </strong>
          </div>

        </div>

        <button
          type="button"
          className="primary-dashboard-button"
          style={{ width: "auto", marginBottom: "18px" }}
          onClick={() => setShowAllRecipes((current) => !current)}
        >
          {showAllRecipes
            ? "Show Personalized Recommendations"
            : "Browse All Recipes"}
        </button>

        <div className="meal-grid">

          {(showAllRecipes ? allRecipes : data.recommendations).map((meal) => (
            <article
              className="meal-card"
              key={meal.id}
            >
              <div className="meal-card-top">

                <div>
                  <span className="cuisine-chip">
                    {meal.cuisine}
                  </span>

                  <h2>{meal.name}</h2>
                </div>

                <div className="meal-card-actions">
                  <div className="match-score">
                    {meal.matchScore != null ? `${meal.matchScore}%` : "Catalog"}
                    {meal.matchScore != null && <small> match</small>}
                  </div>

                  <button
                    type="button"
                    className={`favorite-button ${
                      favorites.includes(meal.id) ? "is-favorite" : ""
                    }`}
                    onClick={() => toggleFavorite(meal.id)}
                    aria-label={
                      favorites.includes(meal.id)
                        ? `Remove ${meal.name} from favorites`
                        : `Save ${meal.name} to favorites`
                    }
                  >
                    {favorites.includes(meal.id) ? "♥" : "♡"}
                  </button>
                </div>

              </div>

              <p className="ingredients">
                {meal.ingredients.join(", ")}
              </p>

              <div className="meal-meta">
                <span>
                  ⏱ {meal.cookingTime} min
                </span>

                <span>
                  💰 ${meal.estimatedCost.toFixed(2)}
                </span>

                <span>
                  🥗 {meal.dietType}
                </span>
              </div>

              <button
                type="button"
                className="recipe-view-button"
                onClick={() => navigate(`/calendar?recipeId=${meal.id}`)}
              >
                Add to Calendar
              </button>

              <button
                className="primary-dashboard-button"
                onClick={() => toggleMeal(meal)}
              >
                {selectedMeals.some((item) => item.id === meal.id)
                  ? "Remove from Plan"
                  : "Add to Meal Plan"}
              </button>

            </article>
          ))}

        </div>

        {selectedMeals.length > 0 && (
          <div className="selected-plan-bar">
            <div>
              <strong>{selectedMeals.length} meals selected</strong>
              <span>
                Estimated total: $
                {selectedMeals
                  .reduce((sum, meal) => sum + meal.estimatedCost, 0)
                  .toFixed(2)}
              </span>
            </div>

            <button
              className="primary-dashboard-button"
              onClick={async () => {
                try {
                  await api.post("/meal-plans", {
                    mealIds: selectedMeals.map((meal) => meal.id),
                  });

                  await api.post("/groceries/generate");

                  localStorage.setItem(
                    "selectedMeals",
                    JSON.stringify(selectedMeals)
                  );

                  navigate("/groceries");
                } catch (error) {
                  console.error(error);
                  alert("Could not save meal plan");
                }
              }}
            >
              Create Grocery List
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default MealPlanner;
