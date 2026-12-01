const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "../data/meals.js");
const meals = require(file);

const newRecipes = [
  ["Chana Masala", "Indian", "Vegetarian", ["chickpeas","tomato","onion","garlic","ginger","cumin"], 6.25, 25],
  ["Vegetable Pulao", "Indian", "Vegetarian", ["basmati rice","carrot","peas","onion","cumin"], 5.50, 25],
  ["Palak Paneer", "Indian", "Vegetarian", ["spinach","paneer","onion","tomato","garlic"], 8.50, 25],
  ["Aloo Gobi", "Indian", "Vegan", ["potato","cauliflower","onion","tomato","turmeric"], 5.25, 30],
  ["Dal Tadka", "Indian", "Vegan", ["lentils","onion","tomato","garlic","cumin"], 4.75, 25],
  ["Vegetable Upma", "Indian", "Vegetarian", ["semolina","carrot","peas","onion","mustard seeds"], 4.25, 20],
  ["Poha", "Indian", "Vegan", ["flattened rice","onion","peas","turmeric","lemon"], 3.75, 15],
  ["Rajma Masala", "Indian", "Vegan", ["kidney beans","tomato","onion","garlic","ginger"], 6.00, 30],
  ["Caprese Pasta", "Italian", "Vegetarian", ["pasta","tomato","mozzarella","basil","olive oil"], 8.25, 20],
  ["Mushroom Risotto", "Italian", "Vegetarian", ["arborio rice","mushroom","onion","vegetable broth"], 9.50, 30],
  ["Pesto Pasta", "Italian", "Vegetarian", ["pasta","basil","parmesan","olive oil","garlic"], 7.50, 20],
  ["Black Bean Tacos", "Mexican", "Vegan", ["black beans","tortilla","lettuce","tomato","avocado"], 6.50, 15],
  ["Vegetable Quesadilla", "Mexican", "Vegetarian", ["tortilla","cheese","bell pepper","onion"], 6.75, 15],
  ["Burrito Bowl", "Mexican", "Vegan", ["rice","black beans","corn","tomato","avocado"], 7.25, 25],
  ["Falafel Bowl", "Mediterranean", "Vegan", ["chickpeas","cucumber","tomato","lettuce","tahini"], 7.75, 30],
  ["Greek Pita Wrap", "Mediterranean", "Vegetarian", ["pita","feta","cucumber","tomato","yogurt"], 6.50, 15],
  ["Hummus Veggie Bowl", "Mediterranean", "Vegan", ["hummus","carrot","cucumber","chickpeas"], 6.25, 15],
  ["Vegetable Fried Rice", "Asian", "Vegan", ["rice","carrot","peas","soy sauce","garlic"], 5.75, 20],
  ["Tofu Stir Fry", "Asian", "Vegan", ["tofu","broccoli","bell pepper","soy sauce"], 7.25, 20],
  ["Vegetable Noodles", "Asian", "Vegan", ["noodles","carrot","cabbage","soy sauce"], 6.00, 20],
];

const existingNames = new Set(meals.map(m => m.name.toLowerCase()));
let nextId = Math.max(0, ...meals.map(m => Number(m.id) || 0)) + 1;

for (const [name, cuisine, dietType, ingredients, estimatedCost, cookingTime] of newRecipes) {
  if (existingNames.has(name.toLowerCase())) continue;

  meals.push({
    id: nextId++,
    name,
    cuisine,
    dietType,
    ingredients,
    estimatedCost,
    cookingTime
  });

  existingNames.add(name.toLowerCase());
}

fs.copyFileSync(file, file + ".backup");
fs.writeFileSync(file, "module.exports = " + JSON.stringify(meals, null, 2) + ";\n");
console.log("Total recipes:", meals.length);
