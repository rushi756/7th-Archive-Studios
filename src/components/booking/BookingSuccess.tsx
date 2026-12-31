"use client";

import { useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Copy, Info, Mail, RotateCcw } from "lucide-react";
import { BOOKING_PAGE_CONTENT } from "@/src/data/bookingPageContent";
import {
  buildCallSummaryText,
  buildMailtoHref,
  hasIncompleteOptionalDetails,
  type CallBookingValues,
} from "@/src/lib/bookingValidation";

interface BookingSuccessProps {
  values: CallBookingValues;
  onBackToPortfolio: () => void;
  onMakeAnotherBooking: () => void;
}

export function BookingSuccess({
  values,
  onBackToPortfolio,
  onMakeAnotherBooking,
}: BookingSuccessProps) {
  const [copied, setCopied] = useState(false);
  const { confirmation, brandTitle, ownerName } = BOOKING_PAGE_CONTENT;

  const summaryText = buildCallSummaryText(values);
  const isIncomplete = hasIncompleteOptionalDetails(values);

  const subjectParts: string[] = [confirmation.emailSubjectPrefix];
  if (values.preferredDate.trim()) subjectParts.push(`(${values.preferredDate.trim()})`);
  if (values.fullName.trim()) subjectParts.push(`— ${values.fullName.trim()}`);
  const mailtoHref = buildMailtoHref(subjectParts.join(" "), summaryText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Booking request ready confirmation"
      className="px-5 sm:px-10 max-w-4xl mx-auto pb-16"
    >
      <div className="rounded-3xl p-1.5 bg-[#2A44F5] shadow-[0_24px_60px_rgba(14,15,20,0.14)]">
        <div className="rounded-[20px] border-2 border-[#2A44F5] bg-white p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0E0F14]/12 pb-5">
            <div className="inline-flex items-center gap-2.5 text-[#2A44F5]">
              <CheckCircle2 className="w-6 h-6" />
              <span className="text-xs font-mono uppercase tracking-[0.2em]">
                {confirmation.statusBadge}
              </span>
            </div>

            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#2A44F5]">
              {brandTitle} · {ownerName}
            </span>
          </div>

          <div className="space-y-3">
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0E0F14] leading-tight"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              {confirmation.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#0E0F14]/75 leading-relaxed max-w-2xl">
              {confirmation.description}
            </p>
          </div>

          {isIncomplete && (
            <div className="rounded-xl border border-[#2A44F5]/35 bg-[#2A44F5]/6 px-4 py-3 flex items-start gap-2.5 text-xs text-[#1F34C9] leading-relaxed">
              <Info className="w-4 h-4 text-[#2A44F5] shrink-0 mt-0.5" />
              <p>{confirmation.incompleteNotice}</p>
            </div>
          )}

          {/* Prepared Request Summary */}
          <div className="rounded-xl border border-[#0E0F14]/14 bg-[#F0F1FA] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0E0F14]/65">
                {confirmation.summaryHeading}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E0F14] text-white text-xs font-medium hover:bg-[#2A44F5] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#42D4E8]" />
                      <span>{confirmation.copiedButtonLabel}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{confirmation.copyButtonLabel}</span>
                    </>
                  )}
                </button>

                {mailtoHref && (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#2A44F5] text-[#2A44F5] text-xs font-medium hover:bg-[#2A44F5] hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{confirmation.emailDraftLabel}</span>
                  </a>
                )}
              </div>
            </div>

            <pre className="whitespace-pre-wrap font-mono text-xs text-[#0E0F14]/85 leading-relaxed overflow-x-auto">
              {summaryText}
            </pre>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#0E0F14]/18 text-xs font-bold tracking-[-0.025em] text-[#0E0F14] hover:border-[#2A44F5] hover:text-[#2A44F5] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{confirmation.backButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={onMakeAnotherBooking}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2A44F5] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#1F34C9] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{confirmation.anotherBookingLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
