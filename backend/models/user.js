const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    preferences: {
      dietType: {
        type: String,
        default: "",
      },

      allergies: {
        type: [String],
        default: [],
      },

      cuisines: {
        type: [String],
        default: [],
      },

      weeklyBudget: {
        type: Number,
        default: 0,
      },

      cookingTime: {
        type: Number,
        default: 30,
      },
    },

    favoriteMeals: {
      type: [Number],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.User || mongoose.model("User", userSchema);