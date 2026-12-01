const User = require("../models/user");

exports.getProfile = async (req, res) => {
  res.json(req.user);
};

exports.updatePreferences = async (req, res) => {
  try {
    const {
      dietType,
      allergies,
      cuisines,
      weeklyBudget,
      cookingTime,
    } = req.body;

    const user = await User.findById(req.user._id);

    user.preferences = {
      dietType,
      allergies,
      cuisines,
      weeklyBudget,
      cookingTime,
    };

    await user.save();

    res.json({
      message: "Preferences saved",
      preferences: user.preferences,
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not update preferences",
    });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const mealId = Number(req.params.mealId);

    if (!Number.isInteger(mealId)) {
      return res.status(400).json({
        message: "Invalid meal ID",
      });
    }

    const user = await User.findById(req.user._id);

    const favorites = user.favoriteMeals || [];

    if (favorites.includes(mealId)) {
      user.favoriteMeals = favorites.filter(
        (id) => id !== mealId
      );
    } else {
      user.favoriteMeals.push(mealId);
    }

    await user.save();

    res.json({
      message: "Favorites updated",
      favoriteMeals: user.favoriteMeals,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not update favorites",
    });
  }
};