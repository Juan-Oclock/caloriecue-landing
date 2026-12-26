import foods from "./foods.json";

// USDA FoodData Central SR Legacy (April 2018), per 100 g edible food.
// Nutrient IDs 1003, 1008 and 1004. Portion weights are editorial examples.
export type Food = (typeof foods)[number];
export const chartSlug = "protein-chart-per-100g";
export const sizes = ["A4", "LETTER"] as const;
export type Size = (typeof sizes)[number];
export const chartFilename = (size: Size) => `caloriecue-protein-per-100g-${size.toLowerCase()}.pdf`;
export const groups = [...new Set(foods.map((food) => food.group))];
export const ranked = [...foods].sort((a, b) => b.protein - a.protein);
export const source = (food: Food) => `https://fdc.nal.usda.gov/food-details/${food.fdcId}/nutrients`;

export function serving(food: Food, grams: number) {
  // Scale the unrounded reference values before rounding once for display.
  const tenth = (value: number) => (Math.round((value * grams) / 10 + 1e-9) / 10).toFixed(1);
  return {
    protein: tenth(food.protein),
    kcal: Math.round((food.kcal * grams) / 100),
    fat: tenth(food.fat),
  };
}
