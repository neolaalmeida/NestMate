const meals = require("../data/meals");

const tokenize = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const buildMealText = (meal) => [
  meal.name,
  meal.cuisine,
  meal.dietType,
  ...meal.ingredients,
].join(" ");

function tf(tokens) {
  const counts = {};
  for (const token of tokens) {
    counts[token] = (counts[token] || 0) + 1;
  }

  const total = tokens.length || 1;
  for (const token in counts) {
    counts[token] /= total;
  }
  return counts;
}

function cosineSimilarity(a, b) {
  const keys = new Set([
    ...Object.keys(a),
    ...Object.keys(b),
  ]);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const key of keys) {
    const x = a[key] || 0;
    const y = b[key] || 0;
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }

  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function recommendMeals(preferences = {}) {
  const documents = meals.map((meal) =>
    tokenize(buildMealText(meal))
  );

  const query = tokenize([
    preferences.dietType || "",
    ...(preferences.cuisines || []),
  ].join(" "));

  const N = documents.length;

  const df = {};
  for (const doc of documents) {
    for (const word of new Set(doc)) {
      df[word] = (df[word] || 0) + 1;
    }
  }

  const idf = (word) =>
    Math.log((N + 1) / ((df[word] || 0) + 1)) + 1;

  const vectorize = (tokens) => {
    const frequencies = tf(tokens);
    const vector = {};

    for (const word in frequencies) {
      vector[word] = frequencies[word] * idf(word);
    }
    return vector;
  };

  const queryVector = vectorize(query);

  const allergies = (preferences.allergies || [])
    .map((a) => String(a).toLowerCase().trim())
    .filter(Boolean);

  return meals
    .filter((meal) => {
      const ingredients = meal.ingredients.map((x) =>
        x.toLowerCase()
      );

      return !allergies.some((allergen) =>
        ingredients.some((ingredient) =>
          ingredient.includes(allergen)
        )
      );
    })
    .filter((meal) =>
      !preferences.dietType ||
      meal.dietType.toLowerCase() ===
        preferences.dietType.toLowerCase()
    )
    .map((meal) => {
      const mealVector = vectorize(
        tokenize(buildMealText(meal))
      );

      let score = cosineSimilarity(
        queryVector,
        mealVector
      );

      if (
        (preferences.cuisines || []).some(
          (c) => c.toLowerCase() ===
            meal.cuisine.toLowerCase()
        )
      ) {
        score += 0.2;
      }

      if (
        preferences.cookingTime &&
        meal.cookingTime > preferences.cookingTime
      ) {
        score -= 0.1;
      }

      return { ...meal, score };
    })
    .sort((a, b) => b.score - a.score);
}

module.exports = { recommendMeals };