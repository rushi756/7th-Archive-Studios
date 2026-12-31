import {
  BOOKING_PAGE_CONTENT,
  type BookingFlowType,
  type MeetingDurationMinutes,
  type MeetingTimeSlot,
} from "./bookingPageContent";

export type { BookingFlowType, MeetingDurationMinutes, MeetingTimeSlot };

export type MeetingEnquiryCategory =
  (typeof BOOKING_PAGE_CONTENT.options.meetingPurposeCategories)[number];

export const BOOKING_CONFIG = {
  brandTitle: BOOKING_PAGE_CONTENT.brandTitle,
  ownerName: BOOKING_PAGE_CONTENT.ownerName,
  contactEmail: BOOKING_PAGE_CONTENT.contactEmail,
  googleCalendarAppointmentUrl: BOOKING_PAGE_CONTENT.googleCalendarAppointmentUrl,
  defaultTimezone: BOOKING_PAGE_CONTENT.options.defaultTimezone,
  timezones: BOOKING_PAGE_CONTENT.options.timezones.map((t) => t.value),
  durations: BOOKING_PAGE_CONTENT.options.durations,
  timeSlots: BOOKING_PAGE_CONTENT.options.timeSlots,
  communicationMethods: BOOKING_PAGE_CONTENT.options.communicationMethods,
  meetingEnquiryCategories: BOOKING_PAGE_CONTENT.options.meetingPurposeCategories,
};
