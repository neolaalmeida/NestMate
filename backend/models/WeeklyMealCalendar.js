const mongoose = require("mongoose");

const calendarEntrySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    mealType: {
      type: String,
      enum: ["breakfast", "lunch", "dinner"],
      required: true,
    },
    recipeId: { type: String, required: true },
    recipeName: { type: String, required: true },
    estimatedCost: { type: Number, default: 0 },
  },
  { _id: true }
);

const weeklyMealCalendarSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    weekStart: { type: String, required: true },
    entries: { type: [calendarEntrySchema], default: [] },
  },
  { timestamps: true }
);

weeklyMealCalendarSchema.index(
  { user: 1, weekStart: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.WeeklyMealCalendar ||
  mongoose.model("WeeklyMealCalendar", weeklyMealCalendarSchema);
