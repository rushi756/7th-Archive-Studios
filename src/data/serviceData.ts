export type CapabilityGroupId = "video-motion" | "design-digital" | "content-social";

export interface AgencyCapability {
  id: string;
  title: string;
  groupId: CapabilityGroupId;
  shortExplanation: string;
  previewImage: string;
  chapterStageIndex: number;
  bookingServiceId: string;
}

export interface CapabilityGroup {
  id: CapabilityGroupId;
  number: string;
  title: string;
  subtitle: string;
  accentColor: string;
}

export interface BookableServiceOption {
  id: string;
  label: string;
  groupLabel: string;
  shortDescription: string;
  isCustom?: boolean;
}

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    id: "video-motion",
    number: "01",
    title: "VIDEO & MOTION",
    subtitle: "Pacing, short-form momentum, kinetic systems, and expressive post-production.",
    accentColor: "#B96535",
  },
  {
    id: "design-digital",
    number: "02",
    title: "DESIGN & DIGITAL",
    subtitle: "Editorial letterforms, visual identity, interface design, and interactive web builds.",
    accentColor: "#263D73",
  },
  {
    id: "content-social",
    number: "03",
    title: "CONTENT & SOCIAL",
    subtitle: "Consistent multi-page content systems, visual calendars, and creative direction.",
    accentColor: "#1F5B3B",
  },
];

export const AGENCY_CAPABILITIES: AgencyCapability[] = [
  // GROUP 01 — VIDEO & MOTION
  {
    id: "video-editing",
    title: "Video Editing",
    groupId: "video-motion",
    shortExplanation:
      "Narrative sequencing, audio pre-laps, color grading, and deliberate cut rhythm shaped around story.",
    previewImage: "/assets/images/showcase_video_editing_1797585028715.jpg",
    chapterStageIndex: 2,
    bookingServiceId: "video-editing",
  },
  {
    id: "reel-editing",
    title: "Reel Editing",
    groupId: "video-motion",
    shortExplanation:
      "Vertical short-form edits engineered with clean opening hooks, beat-synced pacing, and mobile-ready framing.",
    previewImage: "/assets/images/showcase_reel_editing_1797585032648.jpg",
    chapterStageIndex: 3,
    bookingServiceId: "reel-editing",
  },
  {
    id: "motion-graphics",
    title: "Motion Graphics",
    groupId: "video-motion",
    shortExplanation:
      "2D and 3D kinetic compositions built with custom easing curves, spatial depth, and visual cohesion.",
    previewImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
    chapterStageIndex: 4,
    bookingServiceId: "motion-graphics",
  },
  {
    id: "visual-effects",
    title: "Visual Effects",
    groupId: "video-motion",
    shortExplanation:
      "Clean compositing, transitions, and atmospheric enhancements that elevate footage naturally.",
    previewImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
    chapterStageIndex: 4,
    bookingServiceId: "motion-graphics",
  },
  {
    id: "animated-typography",
    title: "Animated Typography",
    groupId: "video-motion",
    shortExplanation:
      "Kinetic letterforms, mask reveals, and expressive title choreography synced to voice or score.",
    previewImage: "/assets/images/showcase_typography_poster_1797585032008.jpg",
    chapterStageIndex: 5,
    bookingServiceId: "typography",
  },

  // GROUP 02 — DESIGN & DIGITAL
  {
    id: "typography",
    title: "Typography",
    groupId: "design-digital",
    shortExplanation:
      "Editorial font pairing, optical hierarchy, and disciplined Swiss grids for print and screen.",
    previewImage: "/assets/images/showcase_typography_poster_1797585032008.jpg",
    chapterStageIndex: 5,
    bookingServiceId: "typography",
  },
  {
    id: "visual-design",
    title: "Visual Design",
    groupId: "design-digital",
    shortExplanation:
      "Cohesive art direction, poster layouts, and campaign graphics aligned to a clear visual voice.",
    previewImage: "/assets/images/showcase_typography_poster_1797585032008.jpg",
    chapterStageIndex: 5,
    bookingServiceId: "visual-design",
  },
  {
    id: "web-designing",
    title: "Web Designing",
    groupId: "design-digital",
    shortExplanation:
      "Editorial studio websites designed around responsive layouts, crisp typography, and fluid pacing.",
    previewImage: "/assets/images/showcase_web_design_1797585032480.jpg",
    chapterStageIndex: 6,
    bookingServiceId: "web-design",
  },
  {
    id: "ui-design",
    title: "UI Design",
    groupId: "design-digital",
    shortExplanation:
      "Thoughtful component systems, visual hierarchy, and tactile interaction states across devices.",
    previewImage: "/assets/images/showcase_web_design_1797585032480.jpg",
    chapterStageIndex: 6,
    bookingServiceId: "web-design",
  },
  {
    id: "digital-experiences",
    title: "Digital Experiences",
    groupId: "design-digital",
    shortExplanation:
      "Interactive showcases and motion-aware web builds combining design precision with frontend craft.",
    previewImage: "/assets/images/showcase_web_design_1797585032480.jpg",
    chapterStageIndex: 6,
    bookingServiceId: "web-design",
  },

  // GROUP 03 — CONTENT & SOCIAL
  {
    id: "content-creation",
    title: "Content Creation",
    groupId: "content-social",
    shortExplanation:
      "Original visual concepts, batchable asset formats, and recurring creative series tailored to your channel.",
    previewImage: "/assets/images/showcase_reel_editing_1797585032648.jpg",
    chapterStageIndex: 7,
    bookingServiceId: "content-creation",
  },
  {
    id: "social-media-content",
    title: "Social Media Content",
    groupId: "content-social",
    shortExplanation:
      "Reels, carousels, and cover systems built to maintain a recognizable aesthetic across feeds.",
    previewImage: "/assets/images/showcase_video_editing_1797585028715.jpg",
    chapterStageIndex: 7,
    bookingServiceId: "content-creation",
  },
  {
    id: "social-media-management",
    title: "Social Media Management",
    groupId: "content-social",
    shortExplanation:
      "Visual planning, grid curation, and structured publishing direction across multiple pages.",
    previewImage: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
    chapterStageIndex: 7,
    bookingServiceId: "social-media-management",
  },
  {
    id: "creative-direction",
    title: "Creative Direction",
    groupId: "content-social",
    shortExplanation:
      "Guiding tone, mood, references, and visual language so every deliverable feels unified.",
    previewImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
    chapterStageIndex: 7,
    bookingServiceId: "creative-direction",
  },
];

/**
 * Editable multi-select options for the BOOK A SERVICE workflow.
 * No pricing or payment tiers included by design.
 */
export const BOOKABLE_SERVICES: BookableServiceOption[] = [
  {
    id: "video-editing",
    label: "Video Editing",
    groupLabel: "Video & Motion",
    shortDescription: "Long-form cuts, storytelling pacing, transitions, sound shaping, and color grading.",
  },
  {
    id: "reel-editing",
    label: "Reel Editing",
    groupLabel: "Video & Motion",
    shortDescription: "Short-form vertical reels with clean hooks, beat sync, and mobile-safe typography.",
  },
  {
    id: "motion-graphics",
    label: "Motion Graphics & VFX",
    groupLabel: "Video & Motion",
    shortDescription: "Animated sequences, compositing, transitions, and expressive motion design.",
  },
  {
    id: "typography",
    label: "Typography & Animated Type",
    groupLabel: "Design & Digital",
    shortDescription: "Editorial letterform systems, posters, title cards, and kinetic typography.",
  },
  {
    id: "visual-design",
    label: "Visual Design",
    groupLabel: "Design & Digital",
    shortDescription: "Cohesive graphics, artwork, and visual assets tailored to your brand direction.",
  },
  {
    id: "web-design",
    label: "Web Designing & UI",
    groupLabel: "Design & Digital",
    shortDescription: "Responsive editorial websites, interface layouts, and interactive digital experiences.",
  },
  {
    id: "content-creation",
    label: "Content Creation",
    groupLabel: "Content & Social",
    shortDescription: "Planned visual content, reel series, carousels, and social-ready assets.",
  },
  {
    id: "social-media-management",
    label: "Social Media Management",
    groupLabel: "Content & Social",
    shortDescription: "Ongoing grid cohesion, content direction, and multi-format feed planning.",
  },
  {
    id: "creative-direction",
    label: "Creative Direction",
    groupLabel: "Content & Social",
    shortDescription: "Mood direction, visual frameworks, and cohesive creative guidance across mediums.",
  },
  {
    id: "custom-on-demand",
    label: "Custom / On-Demand",
    groupLabel: "Bespoke",
    shortDescription: "Have a unique idea or combination of services? Describe it directly in your own words.",
    isCustom: true,
  },
];
