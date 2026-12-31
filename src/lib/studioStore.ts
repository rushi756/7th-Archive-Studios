import { useEffect, useState } from "react";
import { AGENCY_CONFIG, type StudioAvailabilityStatus } from "@/src/data/agencyConfig";
import { PORTFOLIO_CONFIG, type SphereWorkTileItem } from "@/src/data/portfolioData";

export const STUDIO_CONTENT_STORAGE_KEY = "7th_archive_studio_content_v1";
export const STUDIO_ENQUIRIES_STORAGE_KEY = "7th_archive_enquiries_v1";

const CONTENT_CHANGE_EVENT = "studio-content-updated";
const ENQUIRIES_CHANGE_EVENT = "studio-enquiries-updated";

export interface ShowreelFrameItem {
  id: string;
  label: string;
  title: string;
  tags: string;
  image: string;
  videoUrl?: string;
}

export interface AdminProjectItem {
  id: string;
  title: string;
  tags: string;
  category: string;
  image: string;
  videoUrl?: string;
  description: string;
  approach: string;
  role: string;
  tools: string[];
  deliverables: string[];
}

export interface StudioContent {
  brand: {
    name: string;
    wordmark: string;
    tagline: string;
    availabilityStatus: StudioAvailabilityStatus;
    contactEmail: string;
    instagramHandle: string;
    instagramUrl: string;
  };
  hero: {
    greeting: string;
    headlineLine1: string;
    headlineLine2: string;
    supportingText: string;
  };
  intro: {
    headlineLine1: string;
    headlineLine2: string;
    description: string;
    ctaLabel: string;
  };
  showreel: {
    coverImage: string;
    videoUrl: string;
    metaLeft: string;
    metaRight: string;
    frames: ShowreelFrameItem[];
  };
  projects: AdminProjectItem[];
  sphereTiles: SphereWorkTileItem[];
  updatedAt: string;
}

export type EnquiryType = "service" | "meeting";
export type EnquiryStatus = "new" | "in_review" | "scheduled" | "archived";

export interface EnquirySubmission {
  id: string;
  createdAt: string;
  type: EnquiryType;
  status: EnquiryStatus;
  fullName: string;
  email: string;
  phone: string;
  adminNotes: string;
  // Service fields
  selectedServices?: string[];
  projectBrief?: string;
  customRequestNote?: string;
  referenceFileNames?: string[];
  // Meeting fields
  communicationMethod?: string;
  enquiryCategory?: string;
  purpose?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  durationMinutes?: number | null;
  timezone?: string;
}

export const STUDIO_IMAGE_PRESETS = [
  {
    label: "Showreel 3D Ribbons",
    url: "/assets/images/agency_showreel_hero.jpg",
  },
  {
    label: "Web Design Showcase",
    url: "/assets/images/showcase_web_design_1797585032480.jpg",
  },
  {
    label: "Motion Graphics Study",
    url: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
  },
  {
    label: "Video Editing Horizon",
    url: "/assets/images/showcase_video_editing_1797585028715.jpg",
  },
  {
    label: "Reel Editing Nocturne",
    url: "/assets/images/showcase_reel_editing_1797585032648.jpg",
  },
  {
    label: "Typography Monograph",
    url: "/assets/images/showcase_typography_poster_1797585032008.jpg",
  },
  {
    label: "Editorial Profile",
    url: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
  },
] as const;

export function getDefaultStudioContent(): StudioContent {
  return {
    brand: {
      name: AGENCY_CONFIG.name,
      wordmark: "7TH ARCHIVE",
      tagline: AGENCY_CONFIG.positioning,
      availabilityStatus: AGENCY_CONFIG.availability.status,
      contactEmail: AGENCY_CONFIG.contact.email,
      instagramHandle: AGENCY_CONFIG.contact.instagramHandle,
      instagramUrl: AGENCY_CONFIG.contact.instagramUrl,
    },
    hero: {
      greeting: PORTFOLIO_CONFIG.hero.greeting,
      headlineLine1: PORTFOLIO_CONFIG.hero.headlineLine1,
      headlineLine2: PORTFOLIO_CONFIG.hero.headlineLine2,
      supportingText: PORTFOLIO_CONFIG.hero.supportingText,
    },
    intro: {
      headlineLine1: "Bold Ideas,",
      headlineLine2: "Brought to Life",
      description:
        "We combine editorial direction, motion craft, interactive web design, and kinetic storytelling to build digital work that feels unforgettable from the very first scroll.",
      ctaLabel: "Our Approach",
    },
    showreel: {
      coverImage: "/assets/images/agency_showreel_hero.jpg",
      videoUrl: "",
      metaLeft: "7TH ARCHIVE — 2026",
      metaRight: "00:48 · Motion / Web / Film",
      frames: [
        {
          id: "reel-01",
          label: "01 / 05",
          title: "STUDIO SHOWREEL 2026",
          tags: "MOTION • 3D • DIRECTION",
          image: "/assets/images/agency_showreel_hero.jpg",
        },
        {
          id: "reel-02",
          label: "02 / 05",
          title: "GOLDEN HOUR HORIZON",
          tags: "VIDEO • COLOR • SOUND",
          image: "/assets/images/showcase_video_editing_1797585028715.jpg",
        },
        {
          id: "reel-03",
          label: "03 / 05",
          title: "NOCTURNE MOTION",
          tags: "REELS • PACING • VFX",
          image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
        },
        {
          id: "reel-04",
          label: "04 / 05",
          title: "ORBITAL KINETIC STUDY",
          tags: "3D • MOTION • SHADERS",
          image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
        },
        {
          id: "reel-05",
          label: "05 / 05",
          title: "ATELIER WEB SYSTEM",
          tags: "CONCEPT • WEB • DESIGN",
          image: "/assets/images/showcase_web_design_1797585032480.jpg",
        },
      ],
    },
    projects: [
      {
        id: "atelier-web",
        title: "Atelier Web System",
        tags: "CONCEPT • WEB • DESIGN • 3D",
        category: "Web Design",
        image: "/assets/images/showcase_web_design_1797585032480.jpg",
        description: PORTFOLIO_CONFIG.chapters[4].showcase.description,
        approach: PORTFOLIO_CONFIG.chapters[4].showcase.approach,
        role: PORTFOLIO_CONFIG.chapters[4].showcase.role,
        tools: [...PORTFOLIO_CONFIG.chapters[4].showcase.tools],
        deliverables: [
          ...(PORTFOLIO_CONFIG.chapters[4].showcase.deliverables ?? [
            "Responsive Web Layout",
            "Interactive System",
          ]),
        ],
      },
      {
        id: "orbital-motion",
        title: "Orbital Kinetic Study",
        tags: "MOTION • 3D • SHADERS • VFX",
        category: "Motion Graphics",
        image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
        description: PORTFOLIO_CONFIG.chapters[2].showcase.description,
        approach: PORTFOLIO_CONFIG.chapters[2].showcase.approach,
        role: PORTFOLIO_CONFIG.chapters[2].showcase.role,
        tools: [...PORTFOLIO_CONFIG.chapters[2].showcase.tools],
        deliverables: [
          ...(PORTFOLIO_CONFIG.chapters[2].showcase.deliverables ?? [
            "3D Motion Loop",
            "Lighting Pass",
          ]),
        ],
      },
      {
        id: "golden-hour",
        title: "Golden Hour Horizon",
        tags: "VIDEO • COLOR • SOUND • EDIT",
        category: "Video Editing",
        image: "/assets/images/showcase_video_editing_1797585028715.jpg",
        description: PORTFOLIO_CONFIG.chapters[0].showcase.description,
        approach: PORTFOLIO_CONFIG.chapters[0].showcase.approach,
        role: PORTFOLIO_CONFIG.chapters[0].showcase.role,
        tools: [...PORTFOLIO_CONFIG.chapters[0].showcase.tools],
        deliverables: [
          ...(PORTFOLIO_CONFIG.chapters[0].showcase.deliverables ?? [
            "16:9 Master Cut",
            "Color Grade",
          ]),
        ],
      },
      {
        id: "nocturne-reel",
        title: "Nocturne Motion",
        tags: "REELS • PACING • SFX • SOCIAL",
        category: "Reel Editing",
        image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
        description: PORTFOLIO_CONFIG.chapters[1].showcase.description,
        approach: PORTFOLIO_CONFIG.chapters[1].showcase.approach,
        role: PORTFOLIO_CONFIG.chapters[1].showcase.role,
        tools: [...PORTFOLIO_CONFIG.chapters[1].showcase.tools],
        deliverables: [
          ...(PORTFOLIO_CONFIG.chapters[1].showcase.deliverables ?? [
            "Vertical Reel Edit",
            "Foley Mix",
          ]),
        ],
      },
      {
        id: "raum-form",
        title: "Raum & Form Monograph",
        tags: "BRAND • TYPE • PRINT • KINETIC",
        category: "Typography",
        image: "/assets/images/showcase_typography_poster_1797585032008.jpg",
        description: PORTFOLIO_CONFIG.chapters[3].showcase.description,
        approach: PORTFOLIO_CONFIG.chapters[3].showcase.approach,
        role: PORTFOLIO_CONFIG.chapters[3].showcase.role,
        tools: [...PORTFOLIO_CONFIG.chapters[3].showcase.tools],
        deliverables: [
          ...(PORTFOLIO_CONFIG.chapters[3].showcase.deliverables ?? [
            "Poster System",
            "Type Hierarchy",
          ]),
        ],
      },
      {
        id: "social-direction",
        title: "Multi-Page Social Direction",
        tags: "CONTENT • STRATEGY • GRID • REELS",
        category: "Content Creation",
        image: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
        description:
          "An editorial social content framework coordinating visual tone, reel rhythm, and carousel grid consistency across multiple creative Instagram channels.",
        approach:
          "Defined modular color moods, cover typography anchors, and repeatable weekly content formats per page so feeds hold distinct visual authority.",
        role: "Content Direction & Social Systems",
        tools: ["Figma", "Premiere Pro", "After Effects"],
        deliverables: [
          "Visual Direction Grid",
          "Reel Format Templates",
          "Content Calendar",
        ],
      },
    ],
    sphereTiles: PORTFOLIO_CONFIG.closingSphereTiles.map((t) => ({ ...t })),
    updatedAt: new Date().toISOString(),
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadStudioContent(): StudioContent {
  const defaults = getDefaultStudioContent();
  const stored = safeReadJson<Partial<StudioContent> | null>(
    STUDIO_CONTENT_STORAGE_KEY,
    null
  );
  if (!stored) return defaults;
  return {
    brand: { ...defaults.brand, ...(stored.brand ?? {}) },
    hero: { ...defaults.hero, ...(stored.hero ?? {}) },
    intro: { ...defaults.intro, ...(stored.intro ?? {}) },
    showreel: {
      ...defaults.showreel,
      ...(stored.showreel ?? {}),
      frames: Array.isArray(stored.showreel?.frames)
        ? stored.showreel.frames
        : defaults.showreel.frames,
    },
    projects: Array.isArray(stored.projects) ? stored.projects : defaults.projects,
    sphereTiles: Array.isArray(stored.sphereTiles)
      ? stored.sphereTiles
      : defaults.sphereTiles,
    updatedAt: stored.updatedAt ?? defaults.updatedAt,
  };
}

export function saveStudioContent(content: StudioContent): StudioContent {
  const next: StudioContent = {
    ...content,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDIO_CONTENT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(CONTENT_CHANGE_EVENT));
  }
  return next;
}

export function resetStudioContent(): StudioContent {
  const defaults = getDefaultStudioContent();
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STUDIO_CONTENT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(CONTENT_CHANGE_EVENT));
  }
  return defaults;
}

export function loadEnquiries(): EnquirySubmission[] {
  const items = safeReadJson<EnquirySubmission[]>(STUDIO_ENQUIRIES_STORAGE_KEY, []);
  if (!Array.isArray(items)) return [];
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveEnquiries(items: EnquirySubmission[]): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDIO_ENQUIRIES_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(ENQUIRIES_CHANGE_EVENT));
  }
}

export function createEnquiryId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ENQ-${ts}-${rand}`;
}

export function addEnquiry(
  input: Omit<EnquirySubmission, "id" | "createdAt" | "status" | "adminNotes">
): EnquirySubmission {
  const entry: EnquirySubmission = {
    ...input,
    id: createEnquiryId(),
    createdAt: new Date().toISOString(),
    status: "new",
    adminNotes: "",
  };
  const current = loadEnquiries();
  saveEnquiries([entry, ...current]);

  // Also persist to Neon Postgres backend when available (non-blocking)
  if (typeof window !== "undefined" && typeof fetch === "function") {
    fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }).catch(() => {});
  }
  return entry;
}

export async function saveStudioContentRemote(
  content: StudioContent
): Promise<{ content: StudioContent; persistedRemote: boolean }> {
  const localSaved = saveStudioContent(content);
  try {
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ content: localSaved }),
    });
    if (res.ok) {
      const data = (await res.json()) as { content?: StudioContent };
      if (data.content) {
        saveStudioContent(data.content);
        return { content: data.content, persistedRemote: true };
      }
      return { content: localSaved, persistedRemote: true };
    }
  } catch {
    // Fallback to localStorage only when backend is unavailable
  }
  return { content: localSaved, persistedRemote: false };
}

export async function fetchEnquiriesRemote(): Promise<EnquirySubmission[] | null> {
  try {
    const res = await fetch("/api/enquiries", {
      credentials: "same-origin",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { enquiries?: EnquirySubmission[] };
    if (Array.isArray(data.enquiries)) {
      saveEnquiries(data.enquiries);
      return data.enquiries;
    }
  } catch {
    return null;
  }
  return null;
}

export async function updateEnquiryRemote(
  id: string,
  patch: Partial<Pick<EnquirySubmission, "status" | "adminNotes">>
): Promise<EnquirySubmission[]> {
  const localNext = updateEnquiry(id, patch);
  try {
    await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(patch),
    });
  } catch {
    // Keep local update if offline
  }
  return localNext;
}

export async function deleteEnquiryRemote(id: string): Promise<EnquirySubmission[]> {
  const localNext = deleteEnquiry(id);
  try {
    await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
  } catch {
    // Keep local deletion if offline
  }
  return localNext;
}

export function updateEnquiry(
  id: string,
  patch: Partial<Pick<EnquirySubmission, "status" | "adminNotes">>
): EnquirySubmission[] {
  const next = loadEnquiries().map((item) =>
    item.id === id ? { ...item, ...patch } : item
  );
  saveEnquiries(next);
  return next;
}

export function deleteEnquiry(id: string): EnquirySubmission[] {
  const next = loadEnquiries().filter((item) => item.id !== id);
  saveEnquiries(next);
  return next;
}

export function useStudioContent(): StudioContent {
  const [content, setContent] = useState<StudioContent>(() => loadStudioContent());

  useEffect(() => {
    const sync = () => setContent(loadStudioContent());
    window.addEventListener(CONTENT_CHANGE_EVENT, sync);
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === STUDIO_CONTENT_STORAGE_KEY) sync();
    };
    window.addEventListener("storage", onStorage);

    // Sync published content from Neon Postgres when configured
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { content?: StudioContent | null } | null) => {
        if (data?.content) {
          saveStudioContent(data.content);
        }
      })
      .catch(() => {});

    return () => {
      window.removeEventListener(CONTENT_CHANGE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return content;
}

export function useEnquiries(): EnquirySubmission[] {
  const [items, setItems] = useState<EnquirySubmission[]>(() => loadEnquiries());

  useEffect(() => {
    const sync = () => setItems(loadEnquiries());
    window.addEventListener(ENQUIRIES_CHANGE_EVENT, sync);
    window.addEventListener("storage", (e) => {
      if (!e.key || e.key === STUDIO_ENQUIRIES_STORAGE_KEY) sync();
    });
    return () => {
      window.removeEventListener(ENQUIRIES_CHANGE_EVENT, sync);
    };
  }, []);

  return items;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, " ");
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildEnquiriesCsv(items: EnquirySubmission[]): string {
  const headers = [
    "ID",
    "Date",
    "Type",
    "Status",
    "Name",
    "Email",
    "Phone",
    "Details",
    "Admin Notes",
  ];
  const rows = items.map((item) => {
    const details =
      item.type === "service"
        ? [
            item.selectedServices?.length
              ? `Services: ${item.selectedServices.join("; ")}`
              : "",
            item.projectBrief ? `Brief: ${item.projectBrief}` : "",
            item.customRequestNote ? `Custom: ${item.customRequestNote}` : "",
            item.referenceFileNames?.length
              ? `Refs: ${item.referenceFileNames.join("; ")}`
              : "",
          ]
            .filter(Boolean)
            .join(" | ")
        : [
            item.enquiryCategory ? `Category: ${item.enquiryCategory}` : "",
            item.purpose ? `Purpose: ${item.purpose}` : "",
            item.preferredDate ? `Date: ${item.preferredDate}` : "",
            item.preferredTimeSlot ? `Slot: ${item.preferredTimeSlot}` : "",
            item.durationMinutes ? `Duration: ${item.durationMinutes}m` : "",
            item.timezone ? `TZ: ${item.timezone}` : "",
            item.communicationMethod ? `Method: ${item.communicationMethod}` : "",
          ]
            .filter(Boolean)
            .join(" | ");

    return [
      item.id,
      item.createdAt,
      item.type,
      item.status,
      item.fullName,
      item.email,
      item.phone,
      details,
      item.adminNotes,
    ]
      .map((cell) => escapeCsvCell(String(cell ?? "")))
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

export function getVideoEmbedUrl(url: string): { kind: "direct" | "iframe" | "none"; src: string } {
  const trimmed = url.trim();
  if (!trimmed) return { kind: "none", src: "" };
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      kind: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }
  return { kind: "direct", src: trimmed };
}
