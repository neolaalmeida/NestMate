import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.get(`/recipes/${encodeURIComponent(id)}`)
      .then((response) => {
        if (active) setRecipe(response.data.recipe);
      })
      .catch(() => {
        if (active) setError("Could not load recipe.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="dashboard-loading">Loading recipe...</div>;
  if (error) return <div className="dashboard-loading">{error}</div>;

  return (
    <div className="meal-page">
      <div className="meal-container">
        <button className="back-button" onClick={() => navigate("/meals")}>← Back to Recipes</button>

        <section className="dashboard-card recipe-detail-card">
          <p className="eyebrow">{recipe.cuisine}</p>
          <h1>{recipe.name}</h1>

          <div className="recipe-detail-meta">
            <span>🍽 {recipe.dietType}</span>
            <span>⏱ {recipe.cookingTime} minutes</span>
            <span>💰 ${Number(recipe.estimatedCost).toFixed(2)}</span>
            <span>👥 {recipe.servings ?? "Not specified"} servings</span>
          </div>

          <h2>Ingredients</h2>
          <ul>
            {(recipe.ingredients || []).map((ingredient, i) => (
              <li key={i}>{typeof ingredient === "string" ? ingredient : `${ingredient.quantity ?? ""} ${ingredient.unit ?? ""} ${ingredient.name ?? ""}`}</li>
            ))}
          </ul>

          <h2>Cooking Instructions</h2>
          {recipe.instructions?.length ? (
            <ol>{recipe.instructions.map((step, i) => <li key={i}>{step}</li>)}</ol>
          ) : (
            <p>Step-by-step instructions are being added to this recipe.</p>
          )}

          <h2>Allergen Information</h2>
          <p>{recipe.allergens?.length ? recipe.allergens.join(", ") : "Allergen information has not been verified."}</p>

          <p className="recipe-cost-note">
            Estimated meal cost only. Actual grocery prices may vary.
          </p>
        </section>
      </div>
    </div>
  );
}

export default RecipeDetails;
