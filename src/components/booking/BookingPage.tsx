"use client";

import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { BOOKING_PAGE_CONTENT, type BookingFlowType } from "@/src/data/bookingPageContent";
import {
  getOptionalFormatHints,
  type CallBookingValues,
} from "@/src/lib/bookingValidation";
import { BookingHero } from "@/src/components/booking/BookingHero";
import { MeetingScheduler } from "@/src/components/booking/MeetingScheduler";
import { BookingSuccess } from "@/src/components/booking/BookingSuccess";
import { ServiceBookingView } from "@/src/components/booking/ServiceBookingView";

interface BookingPageProps {
  initialType?: BookingFlowType;
  initialServiceId?: string;
  onSelectType?: (type: BookingFlowType) => void;
  onBackToPortfolio: () => void;
}

function createInitialCallValues(): CallBookingValues {
  return {
    fullName: "",
    email: "",
    phone: "",
    communicationMethod: "",
    enquiryCategory: "",
    purpose: "",
    preferredDate: "",
    preferredTimeSlot: "",
    durationMinutes: 30,
    timezone: BOOKING_PAGE_CONTENT.options.defaultTimezone,
  };
}

export function BookingPage({
  initialType = "service",
  initialServiceId,
  onSelectType,
  onBackToPortfolio,
}: BookingPageProps) {
  const [activeType, setActiveType] = useState<BookingFlowType>(initialType);
  const [values, setValues] = useState<CallBookingValues>(createInitialCallValues);
  const [submitted, setSubmitted] = useState(false);

  const { yourDetails, meetingPurpose } = BOOKING_PAGE_CONTENT.sections;
  const { options, flowSwitcher, serviceBooking } = BOOKING_PAGE_CONTENT;

  // Keep synced if parent route changes between /book?type=service and /book?type=meeting
  const resolvedType = onSelectType ? initialType : activeType;

  const formatHints = useMemo(() => getOptionalFormatHints(values), [values]);

  const handlePatch = (patch: Partial<CallBookingValues>) => {
    setValues((prev) => ({ ...prev, ...patch }));
  };

  const handleSwitchType = (nextType: BookingFlowType) => {
    if (onSelectType) {
      onSelectType(nextType);
    } else {
      setActiveType(nextType);
    }
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleScrollToSchedule = () => {
    const el = document.getElementById("schedule-meeting");
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleMakeAnotherBooking = () => {
    setSubmitted(false);
    setValues(createInitialCallValues());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#F0F1FA] text-[#0E0F14] pb-20">
      {/* Shared Top Bar + Compact Switcher between BOOK A SERVICE & BOOK A MEET */}
      {resolvedType === "service" ? (
        <section className="relative pt-10 sm:pt-14 pb-6 sm:pb-8 px-5 sm:px-10 max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-7">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-2 text-xs font-bold tracking-[-0.025em] text-[#0E0F14]/72 hover:text-[#2A44F5] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{BOOKING_PAGE_CONTENT.hero.backButtonLabel}</span>
            </button>

            <span className="text-[9.5px] sm:text-[10.5px] font-mono uppercase tracking-[0.06em] sm:tracking-[0.22em] text-[#2A44F5] text-right whitespace-nowrap">
              {serviceBooking.kickerLabel}
            </span>
          </div>

          <div className="space-y-4 border-b border-[#0E0F14]/12 pb-7">
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight leading-[1.04] text-[#0E0F14]"
              style={{ fontFamily: "var(--font-display-agency)", textWrap: "balance" }}
            >
              {serviceBooking.heading}
            </h1>
            <p className="text-sm sm:text-base text-[#0E0F14]/72 leading-relaxed max-w-2xl">
              {serviceBooking.description}
            </p>
          </div>
        </section>
      ) : (
        <BookingHero
          onBackToPortfolio={onBackToPortfolio}
          onBookCallClick={handleScrollToSchedule}
          showBookCallButton={!submitted}
        />
      )}

      {/* Distinct Two-Choice Switcher */}
      <div className="px-5 sm:px-10 max-w-4xl mx-auto mb-7">
        <div
          role="tablist"
          aria-label={flowSwitcher.ariaLabel}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <button
            role="tab"
            type="button"
            aria-selected={resolvedType === "service"}
            onClick={() => handleSwitchType("service")}
            className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
              resolvedType === "service"
                ? "bg-[#0E0F14] border-[#0E0F14] text-white"
                : "bg-white border-[#0E0F14]/14 text-[#0E0F14] hover:border-[#2A44F5]"
            }`}
          >
            <div className="text-xs font-mono uppercase tracking-[0.16em] font-semibold">
              {flowSwitcher.serviceTab.label}
            </div>
            <div
              className={`text-xs mt-0.5 ${
                resolvedType === "service" ? "text-white/72" : "text-[#0E0F14]/62"
              }`}
            >
              {flowSwitcher.serviceTab.subtitle}
            </div>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={resolvedType === "meeting"}
            onClick={() => handleSwitchType("meeting")}
            className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
              resolvedType === "meeting"
                ? "bg-[#2A44F5] border-[#2A44F5] text-white"
                : "bg-white border-[#0E0F14]/14 text-[#0E0F14] hover:border-[#2A44F5]"
            }`}
          >
            <div className="text-xs font-mono uppercase tracking-[0.16em] font-semibold">
              {flowSwitcher.meetingTab.label}
            </div>
            <div
              className={`text-xs mt-0.5 ${
                resolvedType === "meeting" ? "text-white/78" : "text-[#0E0F14]/62"
              }`}
            >
              {flowSwitcher.meetingTab.subtitle}
            </div>
          </button>
        </div>
      </div>

      {resolvedType === "service" ? (
        <ServiceBookingView
          initialServiceId={initialServiceId}
          onBackToPortfolio={onBackToPortfolio}
        />
      ) : submitted ? (
        <BookingSuccess
          values={values}
          onBackToPortfolio={onBackToPortfolio}
          onMakeAnotherBooking={handleMakeAnotherBooking}
        />
      ) : (
        <form
          noValidate
          onSubmit={(e) => e.preventDefault()}
          className="px-5 sm:px-10 max-w-4xl mx-auto space-y-6"
          aria-label={BOOKING_PAGE_CONTENT.hero.heading}
        >
          {/* 01 — YOUR DETAILS (all optional) */}
          <section
            id="your-details"
            aria-labelledby="heading-your-details"
            className="rounded-2xl border border-[#0E0F14]/14 bg-white p-5 sm:p-8 shadow-sm space-y-5"
          >
            <div className="border-b border-[#0E0F14]/12 pb-4 space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#2A44F5]">
                Section {yourDetails.number}
              </div>
              <h2
                id="heading-your-details"
                className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0E0F14]"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                {yourDetails.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#0E0F14]/68 leading-relaxed">
                {yourDetails.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-full-name"
                  className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                >
                  {yourDetails.fields.fullName.label}{" "}
                  <span className="text-[#0E0F14]/45 font-normal">
                    {yourDetails.fields.fullName.optionalTag}
                  </span>
                </label>
                <input
                  id="booking-full-name"
                  type="text"
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(e) => handlePatch({ fullName: e.target.value })}
                  placeholder={yourDetails.fields.fullName.placeholder}
                  className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-email"
                  className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                >
                  {yourDetails.fields.email.label}{" "}
                  <span className="text-[#0E0F14]/45 font-normal">
                    {yourDetails.fields.email.optionalTag}
                  </span>
                </label>
                <input
                  id="booking-email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => handlePatch({ email: e.target.value })}
                  placeholder={yourDetails.fields.email.placeholder}
                  className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                />
                {formatHints.email && (
                  <p className="mt-1 text-[11px] text-[#1F34C9]">{formatHints.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                >
                  {yourDetails.fields.phone.label}{" "}
                  <span className="text-[#0E0F14]/45 font-normal">
                    {yourDetails.fields.phone.optionalTag}
                  </span>
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => handlePatch({ phone: e.target.value })}
                  placeholder={yourDetails.fields.phone.placeholder}
                  className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-comm-method"
                  className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
                >
                  {yourDetails.fields.communicationMethod.label}{" "}
                  <span className="text-[#0E0F14]/45 font-normal">
                    {yourDetails.fields.communicationMethod.optionalTag}
                  </span>
                </label>
                <select
                  id="booking-comm-method"
                  value={values.communicationMethod}
                  onChange={(e) => handlePatch({ communicationMethod: e.target.value })}
                  className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                >
                  <option value="">
                    {yourDetails.fields.communicationMethod.emptyOptionLabel}
                  </option>
                  {options.communicationMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 02 — MEETING PURPOSE (all optional, no Message field) */}
          <section
            id="meeting-purpose"
            aria-labelledby="heading-meeting-purpose"
            className="rounded-2xl border border-[#0E0F14]/14 bg-white p-5 sm:p-8 shadow-sm space-y-5"
          >
            <div className="border-b border-[#0E0F14]/12 pb-4 space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#2A44F5]">
                Section {meetingPurpose.number}
              </div>
              <h2
                id="heading-meeting-purpose"
                className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0E0F14]"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                {meetingPurpose.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#0E0F14]/68 leading-relaxed">
                {meetingPurpose.subtitle}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-xs font-semibold text-[#0E0F14]">
                  {meetingPurpose.fields.category.label}{" "}
                  <span className="text-[#0E0F14]/45 font-normal">
                    {meetingPurpose.fields.category.optionalTag}
                  </span>
                </div>
                <span className="text-[11px] text-[#0E0F14]/52">
                  {meetingPurpose.fields.category.deselectHint}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {options.meetingPurposeCategories.map((category) => {
                  const isSelected = values.enquiryCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        handlePatch({ enquiryCategory: isSelected ? "" : category })
                      }
                      aria-pressed={isSelected}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#2A44F5] border-[#2A44F5] text-white"
                          : "bg-[#F0F1FA] border-[#0E0F14]/15 text-[#0E0F14]/82 hover:border-[#2A44F5]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-purpose"
                className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
              >
                {meetingPurpose.fields.purpose.label}{" "}
                <span className="text-[#0E0F14]/45 font-normal">
                  {meetingPurpose.fields.purpose.optionalTag}
                </span>
              </label>
              <input
                id="booking-purpose"
                type="text"
                value={values.purpose}
                onChange={(e) => handlePatch({ purpose: e.target.value })}
                placeholder={meetingPurpose.fields.purpose.placeholder}
                className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
              />
            </div>
          </section>

          {/* 03 — SCHEDULE MEETING (all optional) */}
          <MeetingScheduler
            values={values}
            onChange={handlePatch}
            formatHints={formatHints}
            onSubmitted={() => {
              setSubmitted(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </form>
      )}
    </div>
  );
}
