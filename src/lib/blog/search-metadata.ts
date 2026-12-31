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

// These are search snippets. Keep the longer article introductions and
// descriptions used in the feed, social cards and editorial catalog intact.
const shortDescriptions: Record<string, string> = {
  "best-sources-of-protein":
    "Compare protein sources by grams per calorie, cost and serving size. Find options that fit your budget and the meals you already make.",
  "calorie-counting-cheat-sheet":
    "Download a free printable calorie counting PDF with portion examples, calories in common foods, protein swaps, restaurant tips and a 7-day log.",
  "calorie-counting-diet-plan":
    "Mix and match meals in a flexible 7-day plan. Compare sample menus at 1,500, 1,800 and 2,000 calories, with protein and fiber options.",
  "calorie-counting-vs-macro-counting":
    "Compare calorie counting with macro tracking, see what each method measures and learn when tracking calories and protein together makes sense.",
  "calories-in-popular-foods":
    "Look up calories in more than 50 popular foods, from avocado and chicken breast to pizza. Compare portions by food group in a visual guide.",
  "cheat-meals-vs-cheat-days":
    "Compare a cheat meal with a full cheat day using a weekly calorie example. See how to plan for favorite foods and get back to your routine.",
  "does-calorie-counting-work":
    "See what studies say about calorie counting for weight loss, how a food diary can reveal eating patterns and what makes tracking easier to sustain.",
  "healthy-snacks-for-weight-loss":
    "Browse 20 snacks under 200 calories. Compare serving sizes and protein, and get ideas for building a snack from ingredients you have on hand.",
  "how-much-protein-per-day-to-lose-weight":
    "Find out how daily protein targets are calculated for weight loss. Follow the formula and worked examples to estimate grams per day.",
  "how-sleep-affects-weight-loss":
    "Explore what sleep research says about appetite, food choices and weight loss, including how researchers measured changes in body composition.",
  "how-to-break-weight-loss-plateau":
    "Work through seven checks for a weight loss plateau, including weekly trends, portion estimates and changes in your activity level.",
  "how-to-calculate-calorie-deficit":
    "Follow a worked example from the Mifflin-St Jeor BMR formula to daily energy expenditure, then see how to calculate a calorie deficit.",
  "how-to-count-calories":
    "Learn to read food labels, weigh portions and log mixed meals. Walk through common calorie counting mistakes and how to correct them.",
  "how-to-count-calories-without-a-food-scale":
    "Learn five ways to estimate portions without a food scale. Use your hand, common serving sizes and meal photos to log food at home or on the go.",
  "how-to-eat-more-protein":
    "Explore 14 ways to add protein to meals and snacks. Find food swaps and see how to spread your daily protein target across the day.",
  "how-to-lose-weight-fast":
    "Explore realistic weight loss timelines, how to interpret early scale changes and what a four-week plan for meals and activity looks like.",
  "how-to-maintain-weight-loss":
    "Learn how to move from a calorie deficit to maintenance, follow your weight trend and build meal and activity habits you can keep.",
  "how-to-speed-up-metabolism":
    "What affects your metabolic rate? Explore five common strategies, see what the evidence says and learn how to spot metabolism myths.",
  "how-to-start-counting-calories":
    "Follow a four-week plan for starting a food diary. Begin with one meal, practice estimating portions and build a daily logging routine.",
  "how-to-stay-consistent-with-calorie-counting":
    "Keep a food diary through busy days, restaurant meals and weekends. Learn how to simplify logging and restart after missing a day.",
  "how-to-stop-eating-at-night":
    "Notice when evening snacking starts. Look at daytime meals, hunger and bedtime habits to plan a more satisfying evening routine.",
  "how-to-track-calories-eating-out":
    "Estimate restaurant portions, account for sauces and cooking oil, and choose a food log entry when the menu has no calorie information.",
  "intermittent-fasting-and-calorie-counting":
    "See how eating windows and calorie targets differ, what the research says and when keeping a food diary during intermittent fasting can help.",
  "meal-prep-for-beginners":
    "Plan your first month of meal prep with simple recipes, a weekly routine and time-saving tips for shopping, cooking and storing meals.",
  "portion-control-guide":
    "Use your hand and plate to estimate serving sizes without a scale. See visual examples, common portion mistakes and how to review photo estimates.",
  "tdee-calculator-guide":
    "Learn what TDEE means, how activity levels affect your estimate and how to use the free calculator to interpret your daily calorie needs.",
  "track-calories-without-obsessing":
    "Explore flexible ways to track meals, use estimates and take breaks. Learn to recognize when calorie counting is becoming stressful.",
  "volume-eating":
    "Learn how volume eating works with examples of foods low in calorie density. See how to build a larger plate with vegetables and protein.",
  "what-does-1500-calories-look-like":
    "See three examples of a 1,500-calorie day with breakfast, lunch, dinner and snack breakdowns, including high-protein and meal prep options.",
  "what-to-do-after-downloading-calorie-tracker":
    "Set up your calorie tracker, log your first meals and review your first week of entries with a day-by-day plan for beginners.",
  "what-to-drink-to-lose-weight":
    "Compare calories in coffee, tea, soda, juice, smoothies and alcohol. Find simple drink swaps and see how protein shakes fit into your day.",
  "what-to-eat-to-lose-weight":
    "Explore foods rich in protein and fiber, sample meals and practical swaps to help plan what to eat throughout the day.",
  "why-am-i-always-hungry":
    "Explore eight reasons you might feel hungry after eating. Review meal timing, protein, fiber and sleep, then see which habits are worth tracking.",
  "why-your-weight-fluctuates-daily":
    "Why does the scale jump overnight? Learn how water, sodium, stored carbs and food affect daily weigh-ins and how to read your weekly trend.",
};

export function guideSearchDescription(post: Pick<BlogPostMeta, "slug" | "description"> & { revised?: boolean }) {
  if (post.revised || Array.from(post.description).length <= 160) return post.description;
  return Object.hasOwn(shortDescriptions, post.slug) ? shortDescriptions[post.slug] : post.description;
}
