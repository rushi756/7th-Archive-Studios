import type { StudioAvailabilityStatus } from "@/src/data/agencyConfig";
import { BOOKING_PAGE_CONTENT } from "@/src/data/bookingPageContent";
import type { CaseStudyFilter, SkillChapterData } from "@/src/data/portfolioData";
import { BOOKABLE_SERVICES } from "@/src/data/serviceData";

export interface CaseStudyEntry {
  id: string;
  projectTitle: string;
  category: Exclude<CaseStudyFilter, "All Work">;
  chapterNumber: string;
  chapterStageIndex: number;
  mediaImage: string;
  aspect: "16:9" | "9:16" | "4:3" | "3:4";
  overview: string;
  creativeChallenge?: string;
  approach: string;
  execution?: string;
  deliverables?: string[];
  tools: string[];
  role: string;
  chapterRef: SkillChapterData;
}

export interface ServiceBookingValues {
  selectedServiceIds: string[];
  projectBrief: string;
  customRequestNote: string;
  fullName: string;
  email: string;
  phone: string;
  referenceFileNames: string[];
}

export interface AvailabilityMeta {
  dotColor: string;
  borderColor: string;
  textColor: string;
  bgColor: string;
}

export function getAvailabilityMeta(status: StudioAvailabilityStatus): AvailabilityMeta {
  switch (status) {
    case "Open for Enquiries":
      return {
        dotColor: "#1F5B3B",
        borderColor: "rgba(31, 91, 59, 0.28)",
        textColor: "#1F5B3B",
        bgColor: "rgba(31, 91, 59, 0.08)",
      };
    case "Limited Availability":
      return {
        dotColor: "#B96535",
        borderColor: "rgba(185, 101, 53, 0.34)",
        textColor: "#8C431C",
        bgColor: "rgba(185, 101, 53, 0.1)",
      };
    case "Currently Unavailable":
      return {
        dotColor: "#5E564D",
        borderColor: "rgba(94, 86, 77, 0.28)",
        textColor: "#4A433C",
        bgColor: "rgba(94, 86, 77, 0.08)",
      };
  }
}

export function filterCaseStudies<T extends { category: string }>(
  items: readonly T[],
  activeCategory: CaseStudyFilter
): T[] {
  if (activeCategory === "All Work") {
    return [...items];
  }
  return items.filter((item) => item.category === activeCategory);
}

export function resolveSelectedServiceLabels(selectedIds: readonly string[]): string[] {
  const byId = new Map(BOOKABLE_SERVICES.map((s) => [s.id, s.label]));
  return selectedIds.map((id) => byId.get(id) ?? id);
}

export function getServiceBookingFormatHints(values: ServiceBookingValues): {
  email?: string;
} {
  const trimmedEmail = values.email.trim();
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return {
      email: BOOKING_PAGE_CONTENT.serviceBooking.fields.email.formatHint,
    };
  }
  return {};
}

export function buildServiceRequestSummaryText(values: ServiceBookingValues): string {
  const cfg = BOOKING_PAGE_CONTENT.serviceBooking.confirmation;
  const fallback = BOOKING_PAGE_CONTENT.confirmation.fallbackValue;
  const selectedLabels = resolveSelectedServiceLabels(values.selectedServiceIds);
  const includesCustom = values.selectedServiceIds.includes("custom-on-demand");

  const lines = [
    cfg.summaryTitle,
    cfg.summaryStatusLine,
    ``,
    `SELECTED SERVICES:`,
    selectedLabels.length > 0
      ? selectedLabels.map((label) => `- ${label}`).join("\n")
      : `- ${fallback}`,
    ``,
    `SERVICE BRIEF:`,
    `- Description: ${values.projectBrief.trim() || fallback}`,
  ];

  if (includesCustom || values.customRequestNote.trim()) {
    lines.push(`- Custom / On-Demand Note: ${values.customRequestNote.trim() || fallback}`);
  }

  lines.push(
    ``,
    `CLIENT DETAILS:`,
    `- Name: ${values.fullName.trim() || fallback}`,
    `- Email: ${values.email.trim() || fallback}`,
    `- Phone / WhatsApp (optional): ${values.phone.trim() || fallback}`,
    ``,
    `REFERENCE FILES (LOCAL PREVIEW ONLY):`,
    values.referenceFileNames.length > 0
      ? values.referenceFileNames.map((name) => `- ${name}`).join("\n")
      : `- None selected`
  );

  if (values.referenceFileNames.length > 0) {
    lines.push(``, cfg.fileAttachmentNote);
  }

  return lines.join("\n");
}
