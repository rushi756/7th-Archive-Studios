"use client";

import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import { getAvailabilityMeta } from "@/src/lib/agencyHelpers";

interface AvailabilityBadgeProps {
  compact?: boolean;
  tone?: "light" | "dark";
}

export function AvailabilityBadge({ compact = false, tone = "light" }: AvailabilityBadgeProps) {
  const { availability } = AGENCY_CONFIG;
  if (!availability.showIndicator) return null;

  const meta = getAvailabilityMeta(availability.status);

  if (tone === "dark") {
    return (
      <div
        className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-[#FAF8F2]/82"
        title={availability.note}
      >
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{
            backgroundColor:
              availability.status === "Open for Enquiries"
                ? "#7CC49B"
                : availability.status === "Limited Availability"
                ? "#D3834E"
                : "#9B938A",
          }}
        />
        <span>{availability.status}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 font-mono uppercase border ${
        compact
          ? "px-2.5 py-1 text-[9.5px] tracking-[0.15em]"
          : "px-3 py-1 text-[10px] tracking-[0.18em]"
      } rounded-sm`}
      style={{
        backgroundColor: meta.bgColor,
        borderColor: meta.borderColor,
        color: meta.textColor,
      }}
      title={availability.note}
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dotColor }}
      />
      <span>{availability.status}</span>
    </div>
  );
}
