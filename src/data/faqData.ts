export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Editable FAQ entries for 7TH ARCHIVE STUDIOS.
 * Intentionally avoids inventing pricing, refund, revision, or delivery policies.
 */
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-services",
    question: "What services does 7th Archive Studios offer?",
    answer:
      "We work across three core areas: Video & Motion (video editing, reel editing, motion graphics, visual effects, and animated typography), Design & Digital (typography, visual design, web designing, UI design, and digital experiences), and Content & Social (content creation, social media content, social media management, and creative direction).",
  },
  {
    id: "faq-book-service",
    question: "How can I book a service?",
    answer:
      "Select Book a Service from the navigation, capabilities section, or closing area. Choose one or more services, add a short description of what you need, attach any reference images if helpful, and prepare your enquiry summary to share directly with the studio.",
  },
  {
    id: "faq-custom-project",
    question: "Can I request a custom creative project?",
    answer:
      "Yes. Choose the Custom / On-Demand option inside Book a Service, or use Book a Meet if you prefer to talk through a combined or bespoke idea before deciding on individual deliverables.",
  },
  {
    id: "faq-book-meet",
    question: "Can I book a meeting before choosing a service?",
    answer:
      "Yes. Book a Meet is designed specifically for discussing an early idea, asking questions, or exploring a potential collaboration. Every field on that page is optional so you can share as much or as little as you prefer.",
  },
  {
    id: "faq-references",
    question: "Can I provide reference images?",
    answer:
      "Yes. In the Book a Service flow, you can select reference images or visual files to preview locally in your enquiry summary. Because this site runs entirely in the browser, you can also attach those same files when sending your prepared email draft or Instagram message.",
  },
  {
    id: "faq-contact",
    question: "How can I contact the studio?",
    answer:
      "You can reach 7TH ARCHIVE STUDIOS through our two official channels — Email and Instagram — linked in the footer and inside the closing spread of the portfolio book, or by preparing a request via Book a Service or Book a Meet.",
  },
];
