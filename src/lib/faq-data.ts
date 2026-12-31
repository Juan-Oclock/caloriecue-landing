/**
 * Single source of truth for the homepage FAQ.
 *
 * Both the visible accordion (FAQSection.tsx) and the FAQPage JSON-LD
 * structured data (page.tsx) read from this list, so the two can never
 * drift apart — important because mismatched JSON-LD can hurt SEO.
 */

export interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "How accurate is the AI calorie estimation?",
    answer:
      "Photo scans estimate foods and portions. Hidden ingredients, sauces and serving sizes can change the result. Review the estimate and adjust it before saving.",
  },
  {
    question: "Is CalorieCue really free?",
    answer:
      "Yes. You can log meals for free. Eligible users can make up to 3 photo scans and send up to 3 AI Coach messages per day on the free plan. Check the app for local Premium prices and any 7-day trial offer. In 2.9.9, AI, new trials and purchases require Apple to confirm you’re 18 or older, a supported region and a compatible device running iOS or iPadOS 26.2 or later.",
  },
  {
    question: "What types of food can CalorieCue recognize?",
    answer:
      "You can photograph a home-cooked meal, a restaurant dish or a single food. For mixed dishes, check the ingredients and portions the app suggests. You can also scan packaged foods or enter a meal manually.",
  },
  {
    question: "How is this different from MyFitnessPal or Lose It?",
    answer:
      "CalorieCue lets eligible users start a diary entry with a photo, review the estimated portions and edit them before saving. You can also log meals manually for free and track calories and macros against a daily target.",
  },
  {
    question: "Is calorie tracking effective for weight loss?",
    answer:
      "A food diary can help you notice patterns in what you eat and compare your meals with your goals. Weight changes also depend on factors such as activity, sleep, health and medications.",
  },
  {
    question: "Do I need to track every day?",
    answer:
      "No. Try logging a few typical days, including a weekend day, to see how your meals vary. Missing entries can make your weekly totals look lower than they are.",
  },
  {
    question: "What if I eat out a lot?",
    answer:
      "When the restaurant publishes nutrition information, use it to check your entry. For a photo estimate, review the portion you actually ate and add extras such as sauces, drinks or sides.",
  },
  {
    question: "How many calories should I eat to lose 1 lb per week?",
    answer:
      "There’s no fixed calorie target that guarantees a specific weekly change. The calculator estimates daily energy needs for adults. Ask a healthcare professional about a target and pace that fit your health and circumstances.",
  },
  {
    question: "Is my data private and secure?",
    answer:
      "We don’t sell your data. You control Apple Health permissions. Some imported records, including weight, can sync to your CalorieCue account. In 2.9.9, live scans require consent to send the photo to Google Gemini. See our privacy policy for details.",
  },
  {
    question: "Does CalorieCue work offline?",
    answer:
      "AI photo scanning and the AI Coach require an internet connection. However, manual food logging and viewing your diary history work offline — data syncs automatically when you’re back online.",
  },
  {
    question: "Is CalorieCue available on Android?",
    answer:
      "Not yet — we're focused on iOS first. Android is on the roadmap; check back for updates.",
  },
];

interface FaqPageJsonLd {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  mainEntity: Array<{
    "@type": "Question";
    name: string;
    acceptedAnswer: {
      "@type": "Answer";
      text: string;
    };
  }>;
}

/**
 * Build the FAQPage structured-data object from FAQ_ITEMS so the markup
 * stays in lockstep with the rendered questions.
 */
export function buildFaqPageJsonLd(): FaqPageJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
