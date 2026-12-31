import { BOOKING_PAGE_CONTENT, type MeetingDurationMinutes } from "@/src/data/bookingPageContent";

export interface CallBookingValues {
  // 01. Your Details (all optional)
  fullName: string;
  email: string;
  phone: string;
  communicationMethod: string;

  // 02. Meeting Purpose (all optional — no Message field)
  enquiryCategory: string;
  purpose: string;

  // 03. Schedule Meeting (all optional)
  preferredDate: string;
  preferredTimeSlot: string;
  durationMinutes: MeetingDurationMinutes | null;
  timezone: string;
}

export interface BookingFormatHints {
  email?: string;
  preferredDate?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getTodayLocalIsoDate(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isStrictlyFutureIsoDate(dateStr: string, referenceDate = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const todayStr = getTodayLocalIsoDate(referenceDate);
  return dateStr > todayStr;
}

export function formatReadableDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Non-blocking format hints only — never prevents the user from submitting.
 * All fields on the booking page are strictly optional.
 */
export function getOptionalFormatHints(
  values: CallBookingValues,
  referenceDate = new Date()
): BookingFormatHints {
  const hints: BookingFormatHints = {};
  const trimmedEmail = values.email.trim();
  if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
    hints.email = BOOKING_PAGE_CONTENT.sections.yourDetails.fields.email.formatHint;
  }
  const trimmedDate = values.preferredDate.trim();
  if (trimmedDate && !isStrictlyFutureIsoDate(trimmedDate, referenceDate)) {
    hints.preferredDate = BOOKING_PAGE_CONTENT.sections.scheduleMeeting.fields.date.pastDateHint;
  }
  return hints;
}

/**
 * Returns true if key optional details that external scheduling providers
 * normally require (contact email/name or date/time) were left empty.
 */
export function hasIncompleteOptionalDetails(values: CallBookingValues): boolean {
  return (
    !values.fullName.trim() ||
    !values.email.trim() ||
    !values.preferredDate.trim() ||
    !values.preferredTimeSlot.trim()
  );
}

export function buildCallSummaryText(values: CallBookingValues): string {
  const { confirmation } = BOOKING_PAGE_CONTENT;
  const none = confirmation.fallbackValue;
  const flex = confirmation.flexibleValue;

  const dateDisplay = values.preferredDate.trim()
    ? `${formatReadableDate(values.preferredDate)} (${values.preferredDate})`
    : flex;

  const durationDisplay =
    values.durationMinutes !== null ? `${values.durationMinutes} minutes` : flex;

  const lines = [
    confirmation.summaryTitle,
    confirmation.summaryStatusLine,
    ``,
    `YOUR DETAILS:`,
    `- Name: ${values.fullName.trim() || none}`,
    `- Email: ${values.email.trim() || none}`,
    `- Phone / WhatsApp: ${values.phone.trim() || none}`,
    `- Preferred Communication: ${values.communicationMethod.trim() || none}`,
    ``,
    `MEETING PURPOSE:`,
    `- Topic: ${values.enquiryCategory.trim() || none}`,
    `- Purpose: ${values.purpose.trim() || none}`,
    ``,
    `SCHEDULE MEETING:`,
    `- Preferred Date: ${dateDisplay}`,
    `- Preferred Time Slot: ${values.preferredTimeSlot.trim() || flex}`,
    `- Duration: ${durationDisplay}`,
    `- Time Zone: ${values.timezone.trim() || flex}`,
  ];

  return lines.join("\n");
}

export function buildMailtoHref(subject: string, body: string): string | null {
  const to = BOOKING_PAGE_CONTENT.contactEmail.trim();
  if (!to) return null;
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}
