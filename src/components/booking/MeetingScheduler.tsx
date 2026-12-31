"use client";

import { useMemo } from "react";
import { Calendar, Clock, ExternalLink, Globe, Video } from "lucide-react";
import { BOOKING_PAGE_CONTENT, type MeetingDurationMinutes } from "@/src/data/bookingPageContent";
import {
  formatReadableDate,
  getTodayLocalIsoDate,
  type BookingFormatHints,
  type CallBookingValues,
} from "@/src/lib/bookingValidation";
import { addEnquiry } from "@/src/lib/studioStore";
import { BookingConfirmationButton } from "@/src/components/ui/booking-confirmation-button";

interface MeetingSchedulerProps {
  values: CallBookingValues;
  onChange: (patch: Partial<CallBookingValues>) => void;
  formatHints: BookingFormatHints;
  onSubmitted: () => void;
}

function addDaysIso(daysFromToday: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromToday);
  return getTodayLocalIsoDate(dt);
}

export function MeetingScheduler({
  values,
  onChange,
  formatHints,
  onSubmitted,
}: MeetingSchedulerProps) {
  const { scheduleMeeting } = BOOKING_PAGE_CONTENT.sections;
  const { options, submitArea } = BOOKING_PAGE_CONTENT;

  const quickDates = useMemo(
    () =>
      options.quickDates.map((qd) => ({
        label: qd.label,
        iso: addDaysIso(qd.daysFromToday),
      })),
    [options.quickDates]
  );

  const hasRealCalendarLink = Boolean(
    BOOKING_PAGE_CONTENT.googleCalendarAppointmentUrl.trim()
  );

  return (
    <section
      id="schedule-meeting"
      aria-labelledby="heading-schedule-meeting"
      className="scroll-mt-8 rounded-2xl border border-[#0E0F14]/14 bg-white p-5 sm:p-8 shadow-sm space-y-6"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[#0E0F14]/12 pb-5">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#2A44F5]">
            <Video className="w-3.5 h-3.5" />
            <span>Section {scheduleMeeting.number}</span>
          </div>
          <h2
            id="heading-schedule-meeting"
            className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            {scheduleMeeting.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#0E0F14]/70 leading-relaxed">
            {scheduleMeeting.subtitle}
          </p>
        </div>

        <div className="rounded-xl border border-[#2A44F5]/25 bg-[#2A44F5]/8 px-3.5 py-2.5 text-xs space-y-1 sm:max-w-[240px] shrink-0">
          <div className="font-semibold text-[#2A44F5] flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 shrink-0" />
            <span>{scheduleMeeting.badgeTitle}</span>
          </div>
          <p className="text-[11px] text-[#0E0F14]/72 leading-snug">
            {scheduleMeeting.badgeDescription}
          </p>
          {hasRealCalendarLink && (
            <a
              href={BOOKING_PAGE_CONTENT.googleCalendarAppointmentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2A44F5] underline underline-offset-2 pt-0.5"
            >
              <span>{scheduleMeeting.calendarLinkLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* Date + Duration + Timezone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="meet-date-picker"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#0E0F14]"
            >
              <Calendar className="w-3.5 h-3.5 text-[#2A44F5]" />
              <span>
                {scheduleMeeting.fields.date.label}{" "}
                <span className="text-[#0E0F14]/45 font-normal">
                  {scheduleMeeting.fields.date.optionalTag}
                </span>
              </span>
            </label>
            {values.preferredDate && (
              <button
                type="button"
                onClick={() => onChange({ preferredDate: "" })}
                className="text-[11px] font-bold tracking-[-0.025em] text-[#0E0F14]/60 hover:text-[#2A44F5] underline underline-offset-2 cursor-pointer"
              >
                {scheduleMeeting.fields.date.clearLabel}
              </button>
            )}
          </div>

          <input
            id="meet-date-picker"
            type="date"
            value={values.preferredDate}
            onChange={(e) => onChange({ preferredDate: e.target.value })}
            className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
          />

          <div className="flex flex-wrap gap-1.5">
            {quickDates.map((qd) => (
              <button
                key={qd.label}
                type="button"
                onClick={() =>
                  onChange({
                    preferredDate: values.preferredDate === qd.iso ? "" : qd.iso,
                  })
                }
                aria-pressed={values.preferredDate === qd.iso}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  values.preferredDate === qd.iso
                    ? "bg-[#0E0F14] border-[#0E0F14] text-white"
                    : "bg-[#F0F1FA] border-[#0E0F14]/14 text-[#0E0F14]/75 hover:border-[#2A44F5]"
                }`}
              >
                {qd.label}
              </button>
            ))}
          </div>

          {values.preferredDate && !formatHints.preferredDate && (
            <p className="text-[11px] font-mono text-[#2A44F5]">
              {scheduleMeeting.fields.date.selectedPrefix}{" "}
              {formatReadableDate(values.preferredDate)}
            </p>
          )}
          {formatHints.preferredDate && (
            <p className="text-[11px] text-[#1F34C9]">
              {formatHints.preferredDate}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0E0F14]">
              <Clock className="w-3.5 h-3.5 text-[#2A44F5]" />
              <span>
                {scheduleMeeting.fields.duration.label}{" "}
                <span className="text-[#0E0F14]/45 font-normal">
                  {scheduleMeeting.fields.duration.optionalTag}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {options.durations.map((dur: MeetingDurationMinutes) => {
                const active = values.durationMinutes === dur;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() =>
                      onChange({ durationMinutes: active ? null : dur })
                    }
                    aria-pressed={active}
                    className={`py-2 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? "bg-[#2A44F5] border-[#2A44F5] text-white"
                        : "bg-[#F0F1FA] border-[#0E0F14]/15 text-[#0E0F14] hover:border-[#2A44F5]"
                    }`}
                  >
                    {dur}
                    {scheduleMeeting.fields.duration.unitSuffix}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="meet-timezone"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#0E0F14] mb-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#2A44F5]" />
              <span>
                {scheduleMeeting.fields.timezone.label}{" "}
                <span className="text-[#0E0F14]/45 font-normal">
                  {scheduleMeeting.fields.timezone.optionalTag}
                </span>
              </span>
            </label>
            <select
              id="meet-timezone"
              value={values.timezone}
              onChange={(e) => onChange({ timezone: e.target.value })}
              className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
            >
              <option value="">
                {scheduleMeeting.fields.timezone.emptyOptionLabel}
              </option>
              {options.timezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Preferred Time Slots (Optional, Toggleable) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="text-xs font-semibold text-[#0E0F14]">
            {scheduleMeeting.fields.timeSlot.label}{" "}
            <span className="text-[#0E0F14]/45 font-normal">
              {scheduleMeeting.fields.timeSlot.optionalTag}
            </span>
          </div>
          <span className="text-[11px] text-[#0E0F14]/52">
            {scheduleMeeting.fields.timeSlot.deselectHint}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {options.timeSlots.map((slot) => {
            const active = values.preferredTimeSlot === slot.label;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() =>
                  onChange({ preferredTimeSlot: active ? "" : slot.label })
                }
                aria-pressed={active}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0E0F14] border-[#0E0F14] text-white"
                    : "bg-[#F0F1FA] border-[#0E0F14]/14 text-[#0E0F14] hover:border-[#2A44F5]"
                }`}
              >
                <div className="text-xs font-semibold tabular-nums">
                  {slot.label}
                </div>
                <div
                  className={`text-[10px] font-mono uppercase tracking-wider ${
                    active ? "text-[#42D4E8]" : "text-[#0E0F14]/52"
                  }`}
                >
                  {slot.period}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Honest Disclosure & Confirmation Action (never blocked by empty fields) */}
      <div className="pt-5 border-t border-[#0E0F14]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-[11px] text-[#0E0F14]/68 leading-relaxed max-w-md">
          {submitArea.statusPrefix}{" "}
          <strong className="text-[#0E0F14]">{submitArea.statusValue}</strong>.{" "}
          {submitArea.statusSuffix}
        </p>

        <BookingConfirmationButton
          mode="meeting"
          copyOverride={submitArea.buttonCopy}
          onBeforeStart={() => true}
          onComplete={() => {
            addEnquiry({
              type: "meeting",
              fullName: values.fullName.trim(),
              email: values.email.trim(),
              phone: values.phone.trim(),
              communicationMethod: values.communicationMethod,
              enquiryCategory: values.enquiryCategory,
              purpose: values.purpose.trim(),
              preferredDate: values.preferredDate,
              preferredTimeSlot: values.preferredTimeSlot,
              durationMinutes: values.durationMinutes,
              timezone: values.timezone,
            });
            onSubmitted();
          }}
        />
      </div>
    </section>
  );
}
