export type StudioAvailabilityStatus =
  | "Open for Enquiries"
  | "Limited Availability"
  | "Currently Unavailable";

export interface ProcessStage {
  id: string;
  number: string;
  title: string;
  summary: string;
  detail: string;
}

/**
 * Single centralised agency configuration for 7TH ARCHIVE STUDIOS.
 *
 * Replace placeholder contact details, social handles, and availability status
 * here — the hero, header, availability indicator, process timeline, closing
 * sphere, booking pages, and footer all read from this file.
 *
 * Note: Intentionally avoids inventing founding dates, team sizes, years of
 * experience, client rosters, or pricing policies.
 */
export const AGENCY_CONFIG = {
  // Official Brand Identity
  name: "7TH ARCHIVE STUDIOS",
  nameUpper: "7TH ARCHIVE STUDIOS",
  greeting: "HELLO, WELCOME",
  positioning: "Turning ideas into visual experiences.",
  tagline: "Creative thinking, visual storytelling and digital experiences — built with intention.",
  introHeadline: "Ideas that move. Stories that stay.",
  introDescription:
    "7TH ARCHIVE STUDIOS is a creative studio working across video editing, short-form reels, motion graphics, typography, web design, and social media direction — turning concepts into cohesive visual experiences.",
  year: "2026",

  // Editable Studio Availability Indicator (no real-time capacity implied)
  availability: {
    showIndicator: true,
    status: "Open for Enquiries" as StudioAvailabilityStatus,
    note: "Accepting new project enquiries and discovery calls.",
  },

  // Approved Contact Channels ONLY (Instagram & Email)
  contact: {
    email: "hello@7tharchivestudios.example", // Editable placeholder — update with real email
    instagramHandle: "@7tharchivestudios", // Editable placeholder — update with real handle
    instagramUrl: "https://instagram.com", // Editable placeholder — update with real profile URL
  },

  // Hero Header Navigation
  navigation: {
    workLabel: "Our Work",
    servicesLabel: "Our Services",
    bookServiceLabel: "Book a Service",
    bookMeetLabel: "Book a Meet",
  },

  // Editable 4-Stage Process Timeline
  process: {
    kicker: "How We Work",
    heading: "OUR PROCESS",
    description:
      "A clear, collaborative creative workflow designed to take ideas from early conversation to finished visual delivery.",
    stages: [
      {
        id: "discover",
        number: "01",
        title: "DISCOVER",
        summary: "Understand the idea, objectives, and creative requirements.",
        detail:
          "We listen to what you are building, align on context and audience, and gather any references or inspiration you already have.",
      },
      {
        id: "plan",
        number: "02",
        title: "PLAN",
        summary: "Define the creative direction and execution approach.",
        detail:
          "Together we shape the tone, visual direction, formats, and structure so the work moves forward with clear creative intent.",
      },
      {
        id: "create",
        number: "03",
        title: "CREATE",
        summary: "Produce the visual content, design, or digital experience.",
        detail:
          "Editing, motion, typography, web layout, and content craft come together with attention to rhythm, clarity, and detail.",
      },
      {
        id: "deliver",
        number: "04",
        title: "DELIVER",
        summary: "Present finished work, agreed revisions, and final delivery.",
        detail:
          "Final assets are reviewed, refined through agreed adjustments, and prepared in clean formats ready to publish or launch.",
      },
    ] as ProcessStage[],
  },

  // Closing Tiles Sphere Copy (Separate Interactive 3D Section Before Dark Final CTA)
  closingSphere: {
    kicker: "7TH ARCHIVE STUDIOS",
    heading: "LET'S BUILD SOMETHING CREATIVE.",
    description: "Explore our work and let's bring your next idea to life.",
    primaryCta: "BOOK A SERVICE",
    secondaryCta: "BOOK A MEET",
  },

  // Minimal Dark Final Closing Section After Closing Tiles Sphere
  closing: {
    kicker: "7TH ARCHIVE STUDIOS",
    heading: "LET'S BUILD SOMETHING CREATIVE.",
    description: "Have a creative idea or a project in mind? Let's make it happen.",
    primaryCta: "BOOK A SERVICE",
    secondaryCta: "BOOK A MEET",
  },

  // Footer Configuration (Instagram & Email only)
  footer: {
    description:
      "A multidisciplinary creative studio crafting video, motion, typography, web design, and social content with intention.",
    copyright: "© 2026 7TH ARCHIVE STUDIOS. All rights reserved.",
    links: {
      work: "Our Work",
      bookService: "Book a Service",
      bookMeet: "Book a Meet",
      instagram: "Instagram",
      email: "Email",
    },
  },
} as const;
