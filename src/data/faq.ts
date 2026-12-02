/** FAQ copy, shared by the FAQ section and the prerendered page content / structured data. */
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "hire-developer",
    question: "Why not just hire a full-time developer?",
    answer:
      "Hiring in-house is costly, experienced designers can exceed $100k and developers $120k annually, not including the benefits. We deliver senior-level expertise at a fraction of the cost.",
  },
  {
    id: "delivery-time",
    question: "How fast can you deliver my project?",
    answer:
      "Timelines depend on scope, but most projects wrap up within 2-6 weeks. After our initial discussion, you'll receive a clear timeline with milestones.",
  },
  {
    id: "satisfaction",
    question: "What if I'm not satisfied with the outcome?",
    answer:
      "It's rare, but if you're not fully happy, we include unlimited revisions within the project scope. We'll refine until the final product matches your vision.",
  },
  {
    id: "communication",
    question: "How will we talk throughout the project?",
    answer:
      "We typically communicate through Discord, Whatsapp, Telegram or Slack (or your preferred platform) and schedule regular check-ins. You'll always know the progress and have direct access to us when needed.",
  },
  {
    id: "support",
    question: "Do you provide support after the launch?",
    answer:
      "Absolutely. We offer end-to-end support and maintenance plans so your website stays secure, optimized, and up-to-date long after launch.",
  },
];
