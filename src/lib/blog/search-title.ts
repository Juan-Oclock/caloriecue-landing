import type { BlogPostMeta } from "./types";

// The root layout appends the brand. Keep full editorial headlines in the
// article, structured data, social cards and the One Juan catalog.
const shortTitles: Record<string, string> = {
  "ai-calorie-tracking-guide": "How Accurate Is AI Calorie Tracking From Photos?",
  "best-sources-of-protein": "Best Sources of Protein for Weight Loss, Ranked",
  "calorie-counting-cheat-sheet": "Calorie Counting Cheat Sheet (Free Printable PDF)",
  "calorie-counting-diet-plan": "7-Day Calorie Counting Meal Plan With Food Swaps",
  "calorie-counting-meal-prep": "5 Days of High-Protein Meal Prep With Calorie Counts",
  "calorie-counting-vs-macro-counting": "Counting Calories vs Macros — Which Should You Track?",
  "calorie-tracking-on-ozempic": "Tracking Calories and Protein on Ozempic",
  "calories-in-popular-foods": "Calories in Popular Foods by Serving Size",
  "calories-per-gram": "Calories per Gram of Protein, Carbs, Fat and Alcohol",
  "canned-tuna-calories-protein": "Canned Tuna Calories and Protein in Water vs Oil",
  "cheat-meals-vs-cheat-days": "Cheat Meals vs. Cheat Days and Your Weekly Calories",
  "cronometer-vs-myfitnesspal": "Cronometer vs MyFitnessPal (Free Plans Compared)",
  "does-calorie-counting-work": "Does Calorie Counting Work for Weight Loss?",
  "egg-calories-protein": "Egg Calories and Protein — Whole Eggs vs Whites",
  "healthy-snacks-for-weight-loss": "20 Healthy Snacks Under 200 Calories for Weight Loss",
  "high-protein-low-calorie-foods": "40 High-Protein, Low-Calorie Foods Ranked",
  "how-many-calories-should-i-eat": "How Many Calories Should I Eat per Day?",
  "how-much-protein-per-day-to-lose-weight": "How Much Protein Do You Need Daily to Lose Weight?",
  "how-photo-food-logging-works": "How Photo Food Logging Works and What to Check",
  "how-to-break-weight-loss-plateau": "How to Break a Weight Loss Plateau in 7 Steps",
  "how-to-calculate-calorie-deficit": "How to Calculate a Calorie Deficit — Worked Examples",
  "how-to-calculate-calories-in-homemade-food": "How to Calculate Calories in Homemade Food per Serving",
  "how-to-count-calories": "How to Count Calories Accurately, Step by Step",
  "how-to-eat-more-protein": "How to Eat More Protein at Each Meal",
  "how-to-lose-belly-fat": "How to Lose Belly Fat and Track Waist Changes",
  "how-to-lose-weight-fast": "How to Lose Weight Fast and Set a Realistic Pace",
  "how-to-speed-up-metabolism": "Can You Speed Up Your Metabolism? Facts and Myths",
  "how-to-start-counting-calories": "How to Start Counting Calories — A 4-Week Plan",
  "how-to-stay-consistent-with-calorie-counting": "How to Stay Consistent With Calorie Counting",
  "how-to-stop-overeating": "How to Stop Overeating — 8 Practical Strategies",
  "how-to-track-calories": "How to Track Calories — 5 Steps for Beginners",
  "how-to-track-calories-eating-out": "How to Track Calories When Eating Out",
  "intermittent-fasting-and-calorie-counting": "Should You Count Calories While Intermittent Fasting?",
  "portion-control-guide": "A Visual Guide to Portion Control by Hand and Plate",
  "track-calories-without-obsessing": "How to Track Calories Without Obsessing",
  "volume-eating": "Volume Eating — Bigger Portions With Fewer Calories",
  "what-does-1500-calories-look-like": "What Does 1,500 Calories Look Like? 3 Meal Plans",
  "what-to-do-after-downloading-calorie-tracker": "Your First 7 Days With a Calorie Tracker",
  "what-to-drink-to-lose-weight": "What to Drink to Lose Weight — Simple Swaps",
  "what-to-eat-to-lose-weight": "What to Eat to Lose Weight — A Practical Food Guide",
  "why-am-i-always-hungry": "Why Am I Always Hungry? 8 Common Reasons",
  "why-calorie-deficit-isnt-working": "9 Reasons Your Calorie Deficit Isn't Working",
  "why-your-weight-fluctuates-daily": "Why Your Weight Fluctuates From Day to Day",
};

export function guideSearchTitle(post: Pick<BlogPostMeta, "slug" | "title" | "metaTitle"> & { revised?: boolean }) {
  const authored = post.metaTitle?.trim() || post.title;
  // A published revision owns its SEO title. Prefer a future shorter
  // front-matter title over the bundled fallback as well.
  if (post.revised || Array.from(authored + " | CalorieCue").length < 70) return authored;
  return Object.hasOwn(shortTitles, post.slug) ? shortTitles[post.slug] : authored;
}
