import { AGENCY_CONFIG } from "@/src/data/agencyConfig";

export type CaseStudyFilter =
  | "All Work"
  | "Video Editing"
  | "Reel Editing"
  | "Motion Graphics"
  | "Typography"
  | "Web Design"
  | "Content Creation";

export const CASE_STUDY_FILTERS: CaseStudyFilter[] = [
  "All Work",
  "Video Editing",
  "Reel Editing",
  "Motion Graphics",
  "Typography",
  "Web Design",
  "Content Creation",
];

export interface OrbitCardItem {
  id: string;
  label: string;
  sublabel: string;
  category: string;
  angleOffset: number;
  ringRadiusX: number;
  ringRadiusY: number;
  yOffset: number;
  accentColor: string;
  chapterStageIndex: number;
  previewImage?: string;
}

export interface SkillChapterData {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  stageIndex: number;
  accentBg: string;
  accentText: string;
  introHeading: string;
  introBody: string;
  pillars: string[];
  showcase: {
    projectTitle: string;
    category: Exclude<CaseStudyFilter, "All Work">;
    aspect: "16:9" | "9:16" | "4:3" | "3:4";
    mediaImage: string;
    /** Optional .mp4 path under public/videos/ — when omitted, interactive kinetic preview plays */
    mediaVideo?: string;
    mediaType: "video" | "reel" | "motion" | "typography" | "web";
    description: string;
    creativeChallenge?: string;
    approach: string;
    execution?: string;
    deliverables?: string[];
    techniques: string[];
    role: string;
    tools: string[];
    platform?: string;
    contribution?: string;
    designGoals?: string;
    layoutChoices?: string;
    interactionDetails?: string;
  };
}

export interface SocialPagePreview {
  id: string;
  label: string;
  niche: string;
  format: string;
  cadence: string;
  visualTone: string;
  image: string;
}

export interface BookServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  previewImage: string;
  chapterStageIndex?: number;
}

export interface SphereWorkTileItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  image: string;
  accentBg: string;
  stageIndex?: number;
}

export const PORTFOLIO_CONFIG = {
  projectName: AGENCY_CONFIG.nameUpper,
  year: AGENCY_CONFIG.year,
  owner: {
    name: AGENCY_CONFIG.name,
    nameUpper: AGENCY_CONFIG.nameUpper,
    identityLabel: AGENCY_CONFIG.nameUpper,
    passportNumber: "7AS-2026",
    portraitImage: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
    shortIntro: AGENCY_CONFIG.introDescription,
    aboutSummary:
      "Working across video editing, short-form reels, motion graphics, expressive typography, web design, and social media direction — turning concepts into cohesive visual worlds.",
    /** Editable Instagram pages capacity label */
    instagramPagesManaged: "3–5+",
    disciplines: [
      "Content Creation",
      "Social Media Management",
      "Video Editing",
      "Reel Editing",
      "Motion Graphics",
      "Typography",
      "Web Designing",
      "Creative Direction",
    ],
  },
  hero: {
    greeting: AGENCY_CONFIG.greeting,
    headlineLine1: "Ideas that move.",
    headlineLine2: "Stories that stay.",
    supportingText: AGENCY_CONFIG.positioning,
    primaryCta: "Explore Our Work",
    secondaryCta: "Book a Meet",
    badgeText: "7TH ARCHIVE STUDIOS · CREATIVE AGENCY · ",
    leftCornerCard: {
      title: "Turn ideas into motion.",
      description: "Cinematic pacing, reel hooks & fluid visual rhythm.",
      tag: "Video & Reels",
    },
    rightCornerCard: {
      title: "Crafted across mediums.",
      description: "Motion systems, typography & interactive web design.",
      tag: "Motion & Web",
    },
    bottomLeftCaption: "Video · Motion · Design · Digital · Content",
    bottomRightCaption: AGENCY_CONFIG.positioning,
  },
  orbitCards: [
    {
      id: "orbit-video",
      label: "Video Editing",
      sublabel: "Storytelling & Cut Rhythm",
      category: "Chapter 01",
      angleOffset: 0,
      ringRadiusX: 330,
      ringRadiusY: 88,
      yOffset: -18,
      accentColor: "#2A44F5",
      chapterStageIndex: 3,
      previewImage: "/assets/images/showcase_video_editing_1797585028715.jpg",
    },
    {
      id: "orbit-reels",
      label: "Reel Editing",
      sublabel: "Hooks & Short-Form Flow",
      category: "Chapter 02",
      angleOffset: 60,
      ringRadiusX: 330,
      ringRadiusY: 88,
      yOffset: 16,
      accentColor: "#0E0F14",
      chapterStageIndex: 4,
      previewImage: "/assets/images/showcase_reel_editing_1797585032648.jpg",
    },
    {
      id: "orbit-motion",
      label: "Motion Graphics",
      sublabel: "Kinetic Design & VFX",
      category: "Chapter 03",
      angleOffset: 120,
      ringRadiusX: 330,
      ringRadiusY: 88,
      yOffset: -10,
      accentColor: "#1F34C9",
      chapterStageIndex: 5,
      previewImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
    },
    {
      id: "orbit-type",
      label: "Typography",
      sublabel: "Editorial Hierarchy",
      category: "Chapter 04",
      angleOffset: 180,
      ringRadiusX: 330,
      ringRadiusY: 88,
      yOffset: 14,
      accentColor: "#0E0F14",
      chapterStageIndex: 6,
      previewImage: "/assets/images/showcase_typography_poster_1797585032008.jpg",
    },
    {
      id: "orbit-web",
      label: "Web Designing",
      sublabel: "UI & Interactive Systems",
      category: "Chapter 05",
      angleOffset: 240,
      ringRadiusX: 330,
      ringRadiusY: 88,
      yOffset: -14,
      accentColor: "#2A44F5",
      chapterStageIndex: 7,
      previewImage: "/assets/images/showcase_web_design_1797585032480.jpg",
    },
    {
      id: "orbit-social",
      label: "3–5+ IG Pages",
      sublabel: "Content & Visual Strategy",
      category: "Social",
      angleOffset: 300,
      ringRadiusX: 330,
      ringRadiusY: 88,
      yOffset: 12,
      accentColor: "#2A44F5",
      chapterStageIndex: 8,
    },
  ] as OrbitCardItem[],
  whatICanCreate: [
    "Cinematic Videos",
    "High-Retention Reels",
    "Social Media Content",
    "Motion Compositions",
    "Animated Typography",
    "Visual Branding",
    "Website Interfaces",
    "Digital Experiences",
  ],
  ourServices: {
    heading: "OUR SERVICES",
    subtitle:
      "Eight focused creative offerings from 7th Archive Studios — crafted cleanly under one roof.",
    items: [
      {
        id: "video-editing",
        number: "01",
        title: "Video Editing",
        description: "Editorial cuts, pacing, sound shaping, and filmic color grading.",
        previewImage: "/assets/images/showcase_video_editing_1797585028715.jpg",
        chapterStageIndex: 3,
      },
      {
        id: "reel-editing",
        number: "02",
        title: "Reel Editing",
        description: "Vertical short-form edits built with sharp hooks and rhythmic flow.",
        previewImage: "/assets/images/showcase_reel_editing_1797585032648.jpg",
        chapterStageIndex: 4,
      },
      {
        id: "motion-graphics",
        number: "03",
        title: "Motion Graphics",
        description: "2D and 3D kinetic sequences, transitions, and atmospheric VFX.",
        previewImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
        chapterStageIndex: 5,
      },
      {
        id: "typography-visual-design",
        number: "04",
        title: "Typography & Visual Design",
        description: "Editorial letterforms, poster systems, and cohesive visual identity.",
        previewImage: "/assets/images/showcase_typography_poster_1797585032008.jpg",
        chapterStageIndex: 6,
      },
      {
        id: "web-designing",
        number: "05",
        title: "Web Designing",
        description: "Responsive editorial sites, clean UI layouts, and fluid interaction.",
        previewImage: "/assets/images/showcase_web_design_1797585032480.jpg",
        chapterStageIndex: 7,
      },
      {
        id: "content-creation",
        number: "06",
        title: "Content Creation",
        description: "Planned visual concepts, reel series, and social-ready assets.",
        previewImage: "/assets/images/showcase_reel_editing_1797585032648.jpg",
        chapterStageIndex: 8,
      },
      {
        id: "social-media-management",
        number: "07",
        title: "Social Media Management",
        description: "Multi-page grid direction, visual consistency, and batch planning.",
        previewImage: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
        chapterStageIndex: 8,
      },
      {
        id: "custom-creative-projects",
        number: "08",
        title: "Custom Creative Projects",
        description: "Tailored multi-discipline collaborations shaped around your brief.",
        previewImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
      },
    ] as BookServiceItem[],
  },
  chapters: [
    {
      id: "video-editing",
      number: "01",
      title: "Video Editing",
      subtitle: "Narrative Rhythm & Cinema Cut",
      stageIndex: 3,
      accentBg: "#E6725B",
      accentText: "#171613",
      introHeading: "Sculpting Time, Sound & Emotion",
      introBody:
        "Every cut carries weight. From storyboarding pacing to shaping breath between scenes, editing transforms raw footage into a deliberate emotional arc.",
      pillars: [
        "Storytelling & Narrative Arc",
        "Frame-Accurate Sequencing",
        "Seamless Match Transitions",
        "Sound Design & Score Sync",
        "Color Grading & Mood",
        "Visual Rhythm & Pacing",
      ],
      showcase: {
        projectTitle: "Golden Hour Horizon — Editorial Cut",
        category: "Video Editing",
        aspect: "16:9",
        mediaImage: "/assets/images/showcase_video_editing_1797585028715.jpg",
        mediaType: "video",
        description:
          "A cinematic road-film study balancing wide atmospheric landscapes with rhythmic cut-aways, warm halation color grading, and layered ambient sound design.",
        creativeChallenge:
          "Hold viewer attention across slow atmospheric wide shots without losing editorial momentum.",
        approach:
          "Built around acoustic breath and natural motion vectors so every transition feels earned rather than mechanical.",
        execution:
          "Sequenced J and L audio pre-laps ahead of visual cuts, paired with subtle speed ramps and warm 35mm film color emulation.",
        deliverables: ["16:9 Editorial Master Cut", "Sound-Designed Sequence", "Color Grade Look"],
        techniques: [
          "J & L Audio Pre-Laps",
          "Speed-Ramped Motion Matching",
          "35mm Film Emulation LUTs",
        ],
        role: "Video Editing & Color Direction",
        tools: ["Premiere Pro", "DaVinci Resolve", "Soundly"],
      },
    },
    {
      id: "reel-editing",
      number: "02",
      title: "Reel Editing",
      subtitle: "Short-Form Hooks & Momentum",
      stageIndex: 4,
      accentBg: "#171613",
      accentText: "#FAF8F2",
      introHeading: "Built for the First Two Seconds",
      introBody:
        "Short-form storytelling demands immediate clarity without sacrificing craft. Sharp visual hooks, kinetic beat cuts, and tactile sound cues keep viewers locked in.",
      pillars: [
        "Instagram Reels Mastery",
        "Short-Form Storytelling",
        "Thumb-Stopping Opening Hooks",
        "Beat-Synced Micro Pacing",
        "Social Media Native Formats",
        "Dynamic Whip & Mask Cuts",
      ],
      showcase: {
        projectTitle: "Nocturne Motion — Vertical Reel Study",
        category: "Reel Editing",
        aspect: "9:16",
        mediaImage: "/assets/images/showcase_reel_editing_1797585032648.jpg",
        mediaType: "reel",
        description:
          "High-tempo vertical edit combining whip-pan transitions, percussive sound risers, and kinetic caption framing tailored for vertical mobile feeds.",
        creativeChallenge:
          "Deliver immediate visual clarity within the first two seconds while preserving clean visual polish.",
        approach:
          "Anchored the opening 1.2s with an unmistakable motion hook, then alternated tight cadence bursts with brief visual pauses.",
        execution:
          "Layered velocity ramps with custom foley risers and mobile safe-zone typography so captions stay legible on small screens.",
        deliverables: ["9:16 Vertical Reel Edit", "SFX & Foley Mix", "Safe-Zone Caption Framing"],
        techniques: [
          "Velocity Curve Ramping",
          "Rhythmic Foley Layering",
          "Safe-Zone Type Framing",
        ],
        role: "Reel Editing & Sound Design",
        platform: "Instagram Reels · Short-Form Video",
        contribution: "Concept pacing, full edit, SFX layering & export mastering",
        tools: ["After Effects", "Premiere Pro", "CapCut Pro"],
      },
    },
    {
      id: "motion-graphics",
      number: "03",
      title: "Motion Graphics",
      subtitle: "Kinetic Systems & Visual Effects",
      stageIndex: 5,
      accentBg: "#D89A3C",
      accentText: "#171613",
      introHeading: "Design That Thinks in Time",
      introBody:
        "Motion graphics bridge static graphic precision and cinematic energy — turning shapes, light, and spatial depth into expressive animated stories.",
      pillars: [
        "2D & 3D Motion Design",
        "Keyframe Curve Craft",
        "Compositing & Visual Effects",
        "Micro-Timing & Anticipation",
        "Broadcast & Brand Transitions",
        "Animated Visual Storytelling",
      ],
      showcase: {
        projectTitle: "Orbital Kinetic Study — Form in Motion",
        category: "Motion Graphics",
        aspect: "4:3",
        mediaImage: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
        mediaType: "motion",
        description:
          "An exploration of sculptural interlocking ribbons reacting to easing curves, subtle depth-of-field, and directional studio lighting.",
        creativeChallenge:
          "Give abstract geometric motion a tactile physical weight instead of mechanical linear movement.",
        approach:
          "Prioritized physical weight and secondary follow-through over rigid linear interpolation.",
        execution:
          "Shaped custom bezier speed graphs, procedural displacement surfaces, and soft rim compositing for cohesive studio depth.",
        deliverables: ["Motion Loop Study", "Composite Lighting Pass", "Keyframe System"],
        techniques: [
          "Custom Bezier Speed Graphs",
          "Procedural Displacement Maps",
          "Atmospheric Rim Compositing",
        ],
        role: "Motion Design & Compositing",
        tools: ["After Effects", "Blender", "Cinema 4D / WebGL"],
      },
    },
    {
      id: "typography",
      number: "04",
      title: "Typography",
      subtitle: "Editorial Grid & Kinetic Type",
      stageIndex: 6,
      accentBg: "#B96535",
      accentText: "#FAF8F2",
      introHeading: "Letterforms as Architecture",
      introBody:
        "Typography carries voice before a single sentence is read. Through deliberate scale contrast, whitespace, and kinetic choreography, type becomes the visual anchor.",
      pillars: [
        "Expressive Font Pairing",
        "Strict Visual Hierarchy",
        "Swiss & Editorial Layouts",
        "Poster & Print Craft",
        "Kinetic Text Animation",
        "Clear Visual Communication",
      ],
      showcase: {
        projectTitle: "Raum & Form — Editorial Type Monograph",
        category: "Typography",
        aspect: "3:4",
        mediaImage: "/assets/images/showcase_typography_poster_1797585032008.jpg",
        mediaType: "typography",
        description:
          "Print and kinetic poster system pairing bold geometric display letterforms with asymmetric ink shapes, disciplined margins, and tactile cotton-paper grain.",
        creativeChallenge:
          "Build expressive editorial tension while keeping the typographic hierarchy clear and readable at a glance.",
        approach:
          "Balanced dense typographic tension in the center against generous open whitespace at the perimeter.",
        execution:
          "Constructed a modular Swiss grid ratio with optically kerned display headlines and subtle mask reveal transitions.",
        deliverables: ["Editorial Poster System", "Typography Hierarchy Spec", "Kinetic Type Frames"],
        techniques: [
          "Optical Kerning & Leading",
          "Modular Swiss Grid Ratios",
          "Kinetic Mask Reveals",
        ],
        role: "Typography & Graphic Direction",
        tools: ["Illustrator", "Figma", "After Effects"],
      },
    },
    {
      id: "web-designing",
      number: "05",
      title: "Web Designing",
      subtitle: "Interactive Interfaces & Frontend Craft",
      stageIndex: 7,
      accentBg: "#263D73",
      accentText: "#FAF8F2",
      introHeading: "Tactile Digital Experiences",
      introBody:
        "Designing for the browser means designing for motion, responsiveness, and touch — uniting editorial typography with clean component systems and real frontend execution.",
      pillars: [
        "Editorial Website Design",
        "Component UI Systems",
        "Responsive Breakpoint Craft",
        "Scroll & Micro-Interactions",
        "Digital Brand Presentation",
        "Frontend Implementation",
      ],
      showcase: {
        projectTitle: "Atelier Web System — Interactive Showcase",
        category: "Web Design",
        aspect: "16:9",
        mediaImage: "/assets/images/showcase_web_design_1797585032480.jpg",
        mediaType: "web",
        description:
          "A warm travertine-toned studio website built around generous whitespace, crisp editorial grid proportions, and fluid scroll choreography.",
        creativeChallenge:
          "Translate the restraint of a printed studio monograph into a responsive, interactive browser experience.",
        approach:
          "Treated every viewport like a curated magazine spread rather than a stacked SaaS template.",
        execution:
          "Built with semantic React components, responsive CSS grids, and calibrated scroll choreography across desktop and mobile.",
        deliverables: ["Responsive Web Layout", "Component UI System", "Interactive Prototype"],
        designGoals: "Immediate editorial authority, fast scan clarity, tactile hover feedback",
        layoutChoices: "Asymmetric 2-column feature split with disciplined hairline borders",
        interactionDetails: "Scroll-linked reveal pacing, smooth page transitions, responsive touch nav",
        techniques: [
          "Responsive CSS Grid",
          "GSAP Scroll Choreography",
          "Accessible Semantic UI",
        ],
        role: "Web Design & Frontend Craft",
        tools: ["Figma", "React", "TypeScript", "Tailwind CSS", "GSAP"],
      },
    },
  ] as SkillChapterData[],
  socialMediaSection: {
    heading: "Content Creation & Social Media",
    subheading: "Managing 3–5+ Instagram Pages with Visual Consistency",
    description:
      "Beyond single edits, we plan visual calendars, establish cohesive feed aesthetics, and produce recurring short-form video series across multiple creative and niche Instagram pages.",
    highlights: [
      "Multi-Page Content Planning & Batching",
      "Consistent Visual Identity & Grid Curation",
      "Short-Form Reels Production Pipeline",
      "Typography-Driven Carousel & Cover Systems",
    ],
    pages: [
      {
        id: "ig-slot-1",
        label: "Page Slot 01 · Editorial Cinema",
        niche: "Replaceable Niche / Brand Slot",
        format: "Reels + Carousels",
        cadence: "Consistent Weekly Rhythm",
        visualTone: "Warm Monochrome & Amber",
        image: "/assets/images/showcase_video_editing_1797585028715.jpg",
      },
      {
        id: "ig-slot-2",
        label: "Page Slot 02 · Urban Motion",
        niche: "Replaceable Creator / Reel Slot",
        format: "9:16 Hook Reels",
        cadence: "High-Tempo Visual Series",
        visualTone: "High-Contrast Night Street",
        image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
      },
      {
        id: "ig-slot-3",
        label: "Page Slot 03 · Type & Design",
        niche: "Replaceable Design / Art Slot",
        format: "Kinetic Type & Posters",
        cadence: "Curated Grid Aesthetic",
        visualTone: "Swiss Ivory & Burnt Orange",
        image: "/assets/images/showcase_typography_poster_1797585032008.jpg",
      },
      {
        id: "ig-slot-4",
        label: "Page Slot 04 · 3D & Web Lab",
        niche: "Replaceable Studio / UI Slot",
        format: "Motion Loops & UI Reels",
        cadence: "Process Breakdowns",
        visualTone: "Obsidian & Anodized Copper",
        image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
      },
    ] as SocialPagePreview[],
  },
  closingSphereTiles: [
    {
      id: "tile-video-1",
      title: "Golden Hour Horizon — Editorial Cut",
      category: "Video Editing",
      caption: "Narrative rhythm, match-action transitions & warm 35mm film LUTs.",
      image: "/assets/images/showcase_video_editing_1797585028715.jpg",
      accentBg: "#E6725B",
      stageIndex: 3,
    },
    {
      id: "tile-reel-1",
      title: "Nocturne Motion — Vertical Reel Study",
      category: "Reel Editing",
      caption: "Sub-two-second visual hooks, velocity ramps & tactile sound risers.",
      image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
      accentBg: "#171613",
      stageIndex: 4,
    },
    {
      id: "tile-motion-1",
      title: "Orbital Kinetic Study — Form in Motion",
      category: "Motion Graphics",
      caption: "Sculptural 3D forms, custom speed graphs & atmospheric lighting.",
      image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
      accentBg: "#D89A3C",
      stageIndex: 5,
    },
    {
      id: "tile-type-1",
      title: "Raum & Form — Editorial Type Monograph",
      category: "Typography",
      caption: "Swiss modular grid ratios, editorial display scale & tactile print grain.",
      image: "/assets/images/showcase_typography_poster_1797585032008.jpg",
      accentBg: "#B96535",
      stageIndex: 6,
    },
    {
      id: "tile-web-1",
      title: "Atelier Web System — Interactive Showcase",
      category: "Web Designing",
      caption: "Responsive editorial architecture & scroll-linked interactive choreography.",
      image: "/assets/images/showcase_web_design_1797585032480.jpg",
      accentBg: "#263D73",
      stageIndex: 7,
    },
    {
      id: "tile-content-1",
      title: "Visual Batch Production",
      category: "Content Creation",
      caption: "Structured creative calendars turning raw shoots into multi-channel assets.",
      image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
      accentBg: "#1F5B3B",
      stageIndex: 8,
    },
    {
      id: "tile-social-1",
      title: "Multi-Page IG Direction",
      category: "Social Media Work",
      caption: "Cohesive feed aesthetics, reel pipelines & recurring series across 3–5+ pages.",
      image: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
      accentBg: "#1F5B3B",
      stageIndex: 8,
    },
    {
      id: "tile-video-2",
      title: "Acoustic Breath Sequencing",
      category: "Video Editing",
      caption: "J & L audio pre-laps timed to environmental soundscapes.",
      image: "/assets/images/showcase_video_editing_1797585028715.jpg",
      accentBg: "#8C431C",
      stageIndex: 3,
    },
    {
      id: "tile-reel-2",
      title: "Urban Night Motion Series",
      category: "Reel Editing",
      caption: "Safe-zone kinetic captions engineered for high mobile retention.",
      image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
      accentBg: "#171613",
      stageIndex: 4,
    },
    {
      id: "tile-motion-2",
      title: "Broadcast Brand Stings",
      category: "Motion Graphics",
      caption: "Keyframe curve craft with weighted secondary follow-through.",
      image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
      accentBg: "#D89A3C",
      stageIndex: 5,
    },
    {
      id: "tile-type-2",
      title: "Kinetic Mask Letterforms",
      category: "Typography",
      caption: "Editorial contrast pairing serif authority with crisp mono telemetry.",
      image: "/assets/images/showcase_typography_poster_1797585032008.jpg",
      accentBg: "#B96535",
      stageIndex: 6,
    },
    {
      id: "tile-web-2",
      title: "Interactive Showcase Systems",
      category: "Web Designing",
      caption: "Touch-ready viewport transitions built in React, TypeScript & GSAP.",
      image: "/assets/images/showcase_web_design_1797585032480.jpg",
      accentBg: "#263D73",
      stageIndex: 7,
    },
    {
      id: "tile-social-2",
      title: "Editorial Feed Systems",
      category: "Social Media Work",
      caption: "Typography-led carousel covers and modular grid curation across channels.",
      image: "/assets/images/showcase_typography_poster_1797585032008.jpg",
      accentBg: "#263D73",
      stageIndex: 8,
    },
  ] as SphereWorkTileItem[],
  contact: {
    headline: AGENCY_CONFIG.closing.heading,
    supportingMessage:
      "Have a creative idea or a project in mind? Let's make it happen.",
    email: AGENCY_CONFIG.contact.email,
    emailNote: "Editable contact placeholder — update in src/data/agencyConfig.ts",
    instagramHandle: AGENCY_CONFIG.contact.instagramHandle,
    instagramUrl: AGENCY_CONFIG.contact.instagramUrl,
    // Approved contact channels ONLY (Instagram & Email)
    otherLinks: [
      {
        label: "Instagram",
        handle: AGENCY_CONFIG.contact.instagramHandle,
        href: AGENCY_CONFIG.contact.instagramUrl,
      },
    ],
    signature: AGENCY_CONFIG.name,
    closingCard: {
      eyebrow: "What Will We Create Next?",
      sublabel: `${AGENCY_CONFIG.nameUpper} · ${AGENCY_CONFIG.year}`,
      ctaLabel: "Book a Meet",
      reopenLabel: "Reopen Portfolio Book",
    },
  },
};

export const CONTENT_CREATION_CASE_STUDY: SkillChapterData = {
  id: "content-creation-system",
  number: "06",
  title: "Content Creation",
  subtitle: "Multi-Page Social Direction & Visual Systems",
  stageIndex: 8,
  accentBg: "#1F5B3B",
  accentText: "#FAF8F2",
  introHeading: "Cohesive Feeds Built to Last",
  introBody:
    "Structuring recurring visual series, reels pipelines, and typography-led covers so multiple social pages hold a distinct, consistent identity.",
  pillars: [
    "Content Planning & Batching",
    "Visual Grid Curation",
    "Short-Form Reels Pipeline",
    "Typography Cover Systems",
  ],
  showcase: {
    projectTitle: "Multi-Page Social Direction — Visual System",
    category: "Content Creation",
    aspect: "16:9",
    mediaImage: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
    mediaType: "web",
    description:
      "An editorial social content framework coordinating visual tone, reel rhythm, and carousel grid consistency across multiple creative Instagram channels.",
    creativeChallenge:
      "Keep recurring short-form content visually unified across distinct channel themes without repetitive templates.",
    approach:
      "Defined modular color moods, cover typography anchors, and repeatable weekly content formats per page.",
    execution:
      "Organized batchable reels, editorial carousel templates, and cohesive visual slot references for streamlined publishing.",
    deliverables: ["Visual Direction Grid", "Reel Format Templates", "Editorial Content Calendar"],
    techniques: [
      "Grid Tone Sequencing",
      "Modular Carousel Systems",
      "Batch Reel Pipelines",
    ],
    role: "Content Direction & Social Systems",
    tools: ["Figma", "Premiere Pro", "After Effects"],
  },
};
