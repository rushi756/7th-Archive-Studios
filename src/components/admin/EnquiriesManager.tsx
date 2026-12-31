"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Inbox,
  Mail,
  Search,
  Trash2,
} from "lucide-react";
import {
  buildEnquiriesCsv,
  deleteEnquiryRemote,
  updateEnquiryRemote,
  type EnquiryStatus,
  type EnquirySubmission,
  type EnquiryType,
} from "@/src/lib/studioStore";

interface EnquiriesManagerProps {
  enquiries: EnquirySubmission[];
  onRefresh?: () => void;
}

const STATUS_META: Record<
  EnquiryStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-[#2A44F5] text-white",
  },
  in_review: {
    label: "In Review",
    badgeClass: "bg-[#42D4E8]/20 text-[#0B5A68] border border-[#42D4E8]/45",
  },
  scheduled: {
    label: "Scheduled",
    badgeClass: "bg-emerald-500/15 text-emerald-800 border border-emerald-500/30",
  },
  archived: {
    label: "Archived",
    badgeClass: "bg-[#0E0F14]/8 text-[#0E0F14]/60 border border-[#0E0F14]/12",
  },
};

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatEnquiryText(item: EnquirySubmission): string {
  const lines = [
    `ID: ${item.id}`,
    `Type: ${item.type === "service" ? "Service Enquiry" : "Meeting Request"}`,
    `Status: ${STATUS_META[item.status].label}`,
    `Submitted: ${new Date(item.createdAt).toLocaleString()}`,
    `Name: ${item.fullName || "—"}`,
    `Email: ${item.email || "—"}`,
    `Phone: ${item.phone || "—"}`,
  ];
  if (item.type === "service") {
    if (item.selectedServices?.length) {
      lines.push(`Services: ${item.selectedServices.join(", ")}`);
    }
    if (item.projectBrief) lines.push(`Brief: ${item.projectBrief}`);
    if (item.customRequestNote) lines.push(`Custom Note: ${item.customRequestNote}`);
    if (item.referenceFileNames?.length) {
      lines.push(`Reference Files: ${item.referenceFileNames.join(", ")}`);
    }
  } else {
    if (item.enquiryCategory) lines.push(`Category: ${item.enquiryCategory}`);
    if (item.purpose) lines.push(`Purpose: ${item.purpose}`);
    if (item.preferredDate) lines.push(`Preferred Date: ${item.preferredDate}`);
    if (item.preferredTimeSlot) lines.push(`Preferred Time: ${item.preferredTimeSlot}`);
    if (item.durationMinutes) lines.push(`Duration: ${item.durationMinutes} min`);
    if (item.timezone) lines.push(`Timezone: ${item.timezone}`);
    if (item.communicationMethod) {
      lines.push(`Communication Method: ${item.communicationMethod}`);
    }
  }
  if (item.adminNotes) lines.push(`Admin Notes: ${item.adminNotes}`);
  return lines.join("\n");
}

export function EnquiriesManager({ enquiries }: EnquiriesManagerProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | EnquiryType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    enquiries[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        item.id,
        item.fullName,
        item.email,
        item.phone,
        item.projectBrief,
        item.purpose,
        item.enquiryCategory,
        ...(item.selectedServices ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [enquiries, search, typeFilter, statusFilter]);

  const selected = useMemo(
    () =>
      filtered.find((e) => e.id === selectedId) ??
      enquiries.find((e) => e.id === selectedId) ??
      filtered[0] ??
      null,
    [filtered, enquiries, selectedId]
  );

  const handleCopy = async (item: EnquirySubmission) => {
    try {
      await navigator.clipboard.writeText(formatEnquiryText(item));
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-2xl border border-[#0E0F14]/10 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#0E0F14]/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, service, ID..."
              className="w-full rounded-lg border border-[#0E0F14]/12 bg-[#F0F1FA]/60 pl-9 pr-3 py-2 text-xs text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | EnquiryType)}
            className="rounded-lg border border-[#0E0F14]/12 bg-[#F0F1FA]/60 px-3 py-2 text-xs font-medium text-[#0E0F14] focus:outline-none focus:border-[#2A44F5]"
          >
            <option value="all">All Types</option>
            <option value="service">Service Enquiries</option>
            <option value="meeting">Meeting Requests</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | EnquiryStatus)
            }
            className="rounded-lg border border-[#0E0F14]/12 bg-[#F0F1FA]/60 px-3 py-2 text-xs font-medium text-[#0E0F14] focus:outline-none focus:border-[#2A44F5]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="in_review">In Review</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={enquiries.length === 0}
            onClick={() =>
              triggerDownload(
                "7th-archive-enquiries.csv",
                buildEnquiriesCsv(enquiries),
                "text/csv;charset=utf-8"
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0E0F14]/15 bg-white text-xs font-medium text-[#0E0F14] hover:border-[#2A44F5] hover:text-[#2A44F5] disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            disabled={enquiries.length === 0}
            onClick={() =>
              triggerDownload(
                "7th-archive-enquiries.json",
                JSON.stringify(enquiries, null, 2),
                "application/json"
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E0F14] text-white text-xs font-medium hover:bg-[#2A44F5] disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {enquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#0E0F14]/18 bg-white p-14 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F1FA] text-[#2A44F5] mx-auto flex items-center justify-center">
            <Inbox className="w-6 h-6" />
          </div>
          <h3
            className="text-xl font-bold text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            No enquiries yet
          </h3>
          <p className="text-xs sm:text-sm text-[#0E0F14]/60 max-w-md mx-auto">
            Whenever someone submits the <strong>Book a Service</strong> or{" "}
            <strong>Book a Meet</strong> form on the site, the submission appears
            automatically right here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* List Column */}
          <div className="xl:col-span-5 space-y-2.5 max-h-[68vh] overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-xl bg-white border border-[#0E0F14]/10 p-6 text-xs text-[#0E0F14]/55 text-center">
                No enquiries match your current filter.
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = selected?.id === item.id;
                const status = STATUS_META[item.status];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? "bg-white border-[#2A44F5] ring-2 ring-[#2A44F5]/15 shadow-sm"
                        : "bg-white border-[#0E0F14]/10 hover:border-[#2A44F5]/45"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0E0F14]/50">
                        {item.type === "service" ? "Service" : "Meeting"} · {item.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${status.badgeClass}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-[#0E0F14] truncate">
                      {item.fullName || "Unnamed Enquiry"}
                    </div>

                    <div className="text-xs text-[#0E0F14]/60 line-clamp-2">
                      {item.type === "service"
                        ? item.selectedServices?.join(", ") ||
                          item.projectBrief ||
                          "No brief entered"
                        : item.purpose ||
                          item.enquiryCategory ||
                          (item.preferredDate
                            ? `Requested date: ${item.preferredDate}`
                            : "Discovery call request")}
                    </div>

                    <div className="text-[10.5px] font-mono text-[#0E0F14]/45">
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail Column */}
          {selected && (
            <div className="xl:col-span-7 rounded-2xl bg-white border border-[#0E0F14]/10 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0E0F14]/10 pb-5">
                <div className="space-y-1">
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#2A44F5]">
                    {selected.type === "service"
                      ? "Service Enquiry"
                      : "Meeting Request"}{" "}
                    · {selected.id}
                  </div>
                  <h3
                    className="text-2xl font-bold tracking-[-0.025em] text-[#0E0F14]"
                    style={{ fontFamily: "var(--font-display-agency)" }}
                  >
                    {selected.fullName || "Unnamed Enquiry"}
                  </h3>
                  <div className="text-xs text-[#0E0F14]/55">
                    Submitted {new Date(selected.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      void updateEnquiryRemote(selected.id, {
                        status: e.target.value as EnquiryStatus,
                      })
                    }
                    className="rounded-lg border border-[#0E0F14]/15 bg-[#F0F1FA] px-3 py-2 text-xs font-semibold text-[#0E0F14] focus:outline-none focus:border-[#2A44F5]"
                  >
                    <option value="new">New</option>
                    <option value="in_review">In Review</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="archived">Archived</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleCopy(selected)}
                    aria-label="Copy enquiry summary"
                    className="w-9 h-9 rounded-lg border border-[#0E0F14]/15 bg-white flex items-center justify-center text-[#0E0F14]/75 hover:border-[#2A44F5] hover:text-[#2A44F5] cursor-pointer transition-colors"
                  >
                    {copiedId === selected.id ? (
                      <Check className="w-4 h-4 text-[#2A44F5]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  {selected.email && (
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(
                        `Re: 7TH ARCHIVE STUDIOS (${selected.id})`
                      )}`}
                      aria-label="Reply by email"
                      className="w-9 h-9 rounded-lg bg-[#2A44F5] text-white flex items-center justify-center hover:bg-[#1F34C9] transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      void deleteEnquiryRemote(selected.id);
                      setSelectedId(null);
                    }}
                    aria-label="Delete enquiry"
                    className="w-9 h-9 rounded-lg border border-[#0E0F14]/15 bg-white flex items-center justify-center text-[#0E0F14]/55 hover:border-red-500 hover:text-red-600 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Contact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl bg-[#F0F1FA]/70 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50 mb-1">
                    Email
                  </div>
                  <div className="font-medium text-[#0E0F14] break-all">
                    {selected.email || "—"}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F0F1FA]/70 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50 mb-1">
                    Phone
                  </div>
                  <div className="font-medium text-[#0E0F14]">
                    {selected.phone || "—"}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F0F1FA]/70 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50 mb-1">
                    {selected.type === "service" ? "References" : "Method"}
                  </div>
                  <div className="font-medium text-[#0E0F14]">
                    {selected.type === "service"
                      ? selected.referenceFileNames?.length
                        ? selected.referenceFileNames.join(", ")
                        : "None attached"
                      : selected.communicationMethod || "—"}
                  </div>
                </div>
              </div>

              {/* Submission Specific Details */}
              {selected.type === "service" ? (
                <div className="space-y-4">
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#0E0F14]/50 mb-2">
                      Requested Services
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selected.selectedServices?.length ? (
                        selected.selectedServices.map((s) => (
                          <span
                            key={s}
                            className="px-3 py-1 rounded-full bg-[#2A44F5]/10 text-[#2A44F5] text-xs font-semibold"
                          >
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#0E0F14]/50">
                          No specific service selected
                        </span>
                      )}
                    </div>
                  </div>

                  {selected.projectBrief && (
                    <div className="rounded-xl border border-[#0E0F14]/10 p-4 space-y-1">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50">
                        Project Brief
                      </div>
                      <p className="text-sm text-[#0E0F14]/82 leading-relaxed whitespace-pre-wrap">
                        {selected.projectBrief}
                      </p>
                    </div>
                  )}

                  {selected.customRequestNote && (
                    <div className="rounded-xl border border-[#2A44F5]/25 bg-[#2A44F5]/5 p-4 space-y-1">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#2A44F5]">
                        Custom / On-Demand Note
                      </div>
                      <p className="text-sm text-[#0E0F14]/85 leading-relaxed whitespace-pre-wrap">
                        {selected.customRequestNote}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl border border-[#0E0F14]/10 p-3.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50 mb-1">
                      Preferred Date & Slot
                    </div>
                    <div className="text-sm font-semibold text-[#0E0F14]">
                      {selected.preferredDate || "Flexible"} ·{" "}
                      {selected.preferredTimeSlot || "Any time"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#0E0F14]/10 p-3.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50 mb-1">
                      Duration & Timezone
                    </div>
                    <div className="text-sm font-semibold text-[#0E0F14]">
                      {selected.durationMinutes
                        ? `${selected.durationMinutes} min`
                        : "Flexible"}{" "}
                      · {selected.timezone || "Not set"}
                    </div>
                  </div>
                  <div className="sm:col-span-2 rounded-xl border border-[#0E0F14]/10 p-4 space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#0E0F14]/50">
                      Category & Purpose
                    </div>
                    <div className="text-sm font-medium text-[#2A44F5]">
                      {selected.enquiryCategory || "General Discovery Call"}
                    </div>
                    {selected.purpose && (
                      <p className="text-sm text-[#0E0F14]/82 leading-relaxed">
                        {selected.purpose}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Private Admin Notes */}
              <div className="space-y-2 pt-3 border-t border-[#0E0F14]/10">
                <label
                  htmlFor="admin-enquiry-notes"
                  className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#0E0F14]/55"
                >
                  Private Studio Notes
                </label>
                <textarea
                  id="admin-enquiry-notes"
                  rows={3}
                  value={selected.adminNotes}
                  onChange={(e) =>
                    void updateEnquiryRemote(selected.id, {
                      adminNotes: e.target.value,
                    })
                  }
                  placeholder="Track follow-up date, quote notes, or call summary (saved automatically)..."
                  className="w-full rounded-xl border border-[#0E0F14]/15 bg-[#F0F1FA]/55 p-3.5 text-sm text-[#0E0F14] focus:outline-none focus:border-[#2A44F5] focus:bg-white"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
