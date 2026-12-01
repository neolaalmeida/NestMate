const { recommendMeals } =
  require("../services/recommendationService");

exports.getRecommendations = async (req, res) => {
  try {
    const preferences = req.user.preferences;

    const recommendations =
      recommendMeals(preferences);

    const topMeals = recommendations
      .slice(0, 5)
      .map((meal) => ({
        ...meal,
        matchScore: Math.min(
          100,
          Math.round(meal.score * 100)
        ),
      }));

    const estimatedTotal = topMeals.reduce(
      (sum, meal) => sum + meal.estimatedCost,
      0
    );

    res.json({
      preferences,
      weeklyBudget:
        preferences.weeklyBudget || 0,
      estimatedTotal:
        Math.round(estimatedTotal * 100) / 100,
      recommendations: topMeals,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not generate recommendations",
    });
  }
};