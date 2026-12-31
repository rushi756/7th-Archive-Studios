export type BookingFlowType = "service" | "meeting";

export type MeetingDurationMinutes = 15 | 30 | 45 | 60;

export interface MeetingTimeSlot {
  id: string;
  label: string;
  period: "Morning" | "Afternoon" | "Evening";
}

export interface QuickDateOption {
  label: string;
  daysFromToday: number;
}

/**
 * Single centralised content & configuration file for the
 * 7TH ARCHIVE STUDIOS booking experience (`/book`):
 *
 * - `serviceBooking`: Concise BOOK A SERVICE workflow (`/book?type=service`)
 * - `hero` / `sections` / `options` / `submitArea` / `confirmation`:
 *   Simplified optional-only single-page BOOK A MEET workflow (`/book?type=meeting`)
 */
export const BOOKING_PAGE_CONTENT = {
  // Brand & Contact Information (replace placeholder values with real details)
  brandTitle: "7TH ARCHIVE STUDIOS",
  ownerName: "7TH ARCHIVE STUDIOS",
  /**
   * Client-ready contact email for mailto summary drafts.
   * Leave empty ("") to hide the direct email draft button until configured.
   */
  contactEmail: "hello@7tharchivestudios.example",
  /**
   * Optional real Google Calendar Appointment Schedule URL for future integration.
   * Leave empty ("") in frontend-only mode; add a real https://calendar.google.com/... URL
   * later to display a direct scheduling link.
   */
  googleCalendarAppointmentUrl: "",

  // Top Switcher between the two distinct booking flows
  flowSwitcher: {
    ariaLabel: "Choose booking type",
    serviceTab: {
      label: "BOOK A SERVICE",
      subtitle: "Already know what you need",
    },
    meetingTab: {
      label: "BOOK A MEET",
      subtitle: "Discuss an idea or collaboration",
    },
  },

  // BOOK A SERVICE Workflow (concise, no pricing/payments, local reference preview)
  serviceBooking: {
    kickerLabel: "7TH ARCHIVE STUDIOS · Book a Service",
    heading: "BOOK A SERVICE",
    description:
      "Select one or more creative services, share a brief overview and any visual references, and prepare your enquiry summary directly.",
    sections: {
      services: {
        number: "01",
        title: "SELECT SERVICES",
        subtitle: "Choose one or more categories — including Custom / On-Demand for bespoke requests.",
      },
      details: {
        number: "02",
        title: "YOUR DETAILS & BRIEF",
        subtitle: "Keep it simple — tell us briefly what you need and how we can reach you.",
      },
      references: {
        number: "03",
        title: "REFERENCE IMAGES & FILES",
        subtitle: "Optional visual references previewed locally in your browser (not uploaded to a server).",
      },
    },
    fields: {
      projectBrief: {
        label: "Brief Description",
        optionalTag: "(optional)",
        placeholder: "Share a short description of the selected service(s), goals, or format you have in mind...",
      },
      customNote: {
        label: "Custom / On-Demand Details",
        optionalTag: "(optional)",
        placeholder: "Describe your bespoke creative idea or combination of services...",
      },
      fullName: {
        label: "Full Name",
        optionalTag: "(optional)",
        placeholder: "Your full name",
      },
      email: {
        label: "Email Address",
        optionalTag: "(optional)",
        placeholder: "you@domain.com",
        formatHint: "This email looks incomplete—you can still proceed or fix it before sending.",
      },
      phone: {
        label: "Phone / WhatsApp",
        optionalTag: "(optional)",
        placeholder: "+91 98...",
      },
      uploads: {
        buttonLabel: "Add Reference Images or Files",
        helperText: "Images show a local thumbnail preview. Files stay on your device — attach them manually when sending your email or Instagram message.",
        emptyLabel: "No reference files added yet.",
        removeAriaPrefix: "Remove reference file",
      },
    },
    submitArea: {
      statusPrefix: "Enquiry status:",
      statusValue: "Prepared Locally",
      statusSuffix:
        "No payment or live submission happens on this page. Your selected services and brief are formatted below so you can copy or send them via email.",
      buttonCopy: {
        idleLabel: "BOOK NOW",
        activeLabel: "PREPARING YOUR ENQUIRY...",
        completedLabel: "ENQUIRY PREPARED",
        supportingComplete: "Your service enquiry summary is ready below.",
      },
    },
    confirmation: {
      statusBadge: "Service Enquiry Prepared",
      heading: "YOUR SERVICE ENQUIRY IS READY.",
      description:
        "Your selected services, brief, details, and reference file list are formatted below. Copy the summary or open an email draft to send it to 7TH ARCHIVE STUDIOS.",
      summaryHeading: "Prepared Service Summary",
      summaryTitle: "7TH ARCHIVE STUDIOS — SERVICE ENQUIRY",
      summaryStatusLine:
        "Status: Draft prepared locally (no server upload or booking confirmation yet)",
      fileAttachmentNote:
        "Reminder: Please attach the listed reference file(s) directly to your email or Instagram message.",
      emailSubjectPrefix: "7TH ARCHIVE STUDIOS — Service Enquiry",
      copyButtonLabel: "Copy Summary",
      copiedButtonLabel: "Copied Summary",
      emailDraftLabel: "Open Email Draft",
      backButtonLabel: "Back to Portfolio",
      anotherBookingLabel: "Start Another Enquiry",
    },
  },

  // Top Header & Hero (BOOK A MEET — preserved single-page call flow)
  hero: {
    backButtonLabel: "Back to Studio",
    kickerLabel: "7TH ARCHIVE STUDIOS · Book a Meet",
    heading: "CUSTOM / ON-DEMAND CREATIVE SERVICE",
    description:
      "Share as much or as little as you like—every field below is optional. Pick a preferred time to prepare your call request.",
    bookCallButtonLabel: "BOOK A CALL",
    bookCallAriaLabel: "Scroll to Schedule Meeting section",
  },

  // Single-page Section Content for BOOK A MEET (ONLY these 3 sections appear on the page)
  sections: {
    yourDetails: {
      number: "01",
      title: "YOUR DETAILS",
      subtitle: "Optional contact information so we know how to reach you.",
      fields: {
        fullName: {
          label: "Full Name",
          optionalTag: "(optional)",
          placeholder: "Your full name",
        },
        email: {
          label: "Email Address",
          optionalTag: "(optional)",
          placeholder: "you@domain.com",
          formatHint: "This email looks incomplete—you can still proceed or fix it before sending.",
        },
        phone: {
          label: "Phone / WhatsApp",
          optionalTag: "(optional)",
          placeholder: "+91 98...",
        },
        communicationMethod: {
          label: "Preferred Communication Method",
          optionalTag: "(optional)",
          emptyOptionLabel: "No preference",
        },
      },
    },

    meetingPurpose: {
      number: "02",
      title: "MEETING PURPOSE",
      subtitle: "Optionally choose a topic or describe what you would like to discuss.",
      fields: {
        category: {
          label: "Meeting Topic",
          optionalTag: "(optional)",
          deselectHint: "Click an active option again to clear it.",
        },
        purpose: {
          label: "Purpose of the Call",
          optionalTag: "(optional)",
          placeholder: "e.g. Discuss a custom video, motion, design, or web idea",
        },
      },
    },

    scheduleMeeting: {
      number: "03",
      title: "SCHEDULE MEETING",
      subtitle: "Choose a preferred date, duration, time zone, and slot for a call (all optional).",
      badgeTitle: "Google Meet Call Request",
      badgeDescription:
        "No live calendar slot is locked here. A meeting link is shared only after manual confirmation.",
      calendarLinkLabel: "Open Google Calendar Schedule",
      fields: {
        date: {
          label: "Preferred Date",
          optionalTag: "(optional)",
          clearLabel: "Clear date",
          selectedPrefix: "Selected:",
          pastDateHint: "This date is in the past—you can still prepare a draft or pick an upcoming date.",
        },
        duration: {
          label: "Meeting Duration",
          optionalTag: "(optional)",
          unitSuffix: "m",
        },
        timezone: {
          label: "Your Time Zone",
          optionalTag: "(optional)",
          emptyOptionLabel: "No preference",
        },
        timeSlot: {
          label: "Preferred Time Slot",
          optionalTag: "(optional)",
          deselectHint: "Click a selected slot again to clear it.",
        },
      },
    },
  },

  // Selectable Options
  options: {
    defaultTimezone: "Asia/Kolkata",
    timezones: [
      { value: "Asia/Kolkata", label: "Asia/Kolkata (IST, UTC+5:30)" },
      { value: "UTC", label: "UTC" },
      { value: "America/New_York", label: "America/New_York" },
      { value: "America/Los_Angeles", label: "America/Los_Angeles" },
      { value: "Europe/London", label: "Europe/London" },
      { value: "Europe/Berlin", label: "Europe/Berlin" },
      { value: "Asia/Dubai", label: "Asia/Dubai" },
      { value: "Asia/Singapore", label: "Asia/Singapore" },
      { value: "Australia/Sydney", label: "Australia/Sydney" },
    ],
    communicationMethods: [
      "Email",
      "WhatsApp / Phone",
      "Google Meet Follow-up",
      "Instagram DM",
    ],
    meetingPurposeCategories: [
      "New Project",
      "Service Enquiry",
      "Collaboration",
      "Creative Consultation",
      "Pricing Enquiry",
      "Custom Request",
      "General Discussion",
      "Other",
    ],
    durations: [15, 30, 45, 60] as MeetingDurationMinutes[],
    quickDates: [
      { label: "Tomorrow", daysFromToday: 1 },
      { label: "+3 Days", daysFromToday: 3 },
      { label: "Next Week", daysFromToday: 7 },
    ] as QuickDateOption[],
    timeSlots: [
      { id: "10:00", label: "10:00 AM", period: "Morning" },
      { id: "11:30", label: "11:30 AM", period: "Morning" },
      { id: "14:00", label: "02:00 PM", period: "Afternoon" },
      { id: "15:30", label: "03:30 PM", period: "Afternoon" },
      { id: "17:00", label: "05:00 PM", period: "Evening" },
      { id: "18:30", label: "06:30 PM", period: "Evening" },
    ] as MeetingTimeSlot[],
  },

  // Bottom Action & Honest Scheduling Disclosure for BOOK A MEET
  submitArea: {
    statusPrefix: "Request status:",
    statusValue: "Pending Confirmation",
    statusSuffix:
      "All fields are optional. No calendar slots are booked automatically—if an external scheduling provider is connected later, it may require your name, email, and time to confirm an appointment.",
    buttonCopy: {
      idleLabel: "BOOK A CALL",
      activeLabel: "PREPARING YOUR CALL REQUEST...",
      completedLabel: "CALL REQUEST PREPARED",
      supportingComplete: "Your call request summary is ready below.",
    },
  },

  // Confirmation Screen Content for BOOK A MEET
  confirmation: {
    statusBadge: "Call Request Prepared",
    heading: "YOUR CALL REQUEST IS READY.",
    description:
      "Your details, meeting purpose, and schedule preferences are formatted below as Pending Confirmation. Copy the brief or open an email draft to send it directly.",
    incompleteNotice:
      "Some optional fields were left blank. Because no external calendar backend is connected here, this request is prepared locally as a draft and is not automatically confirmed. External scheduling providers generally require contact details and a selected time before confirming an appointment.",
    summaryHeading: "Prepared Request Summary",
    summaryTitle: "7TH ARCHIVE STUDIOS — CALL REQUEST",
    summaryStatusLine:
      "Status: Pending Confirmation (Draft prepared locally — no meeting link generated yet)",
    fallbackValue: "Not provided",
    flexibleValue: "Flexible / Not selected",
    emailSubjectPrefix: "7TH ARCHIVE STUDIOS — Call Request",
    copyButtonLabel: "Copy Summary",
    copiedButtonLabel: "Copied Summary",
    emailDraftLabel: "Open Email Draft",
    backButtonLabel: "Back to Portfolio",
    anotherBookingLabel: "Book Another Call",
  },
} as const;
