"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileImage,
  Mail,
  Paperclip,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { BOOKING_PAGE_CONTENT } from "@/src/data/bookingPageContent";
import { BOOKABLE_SERVICES } from "@/src/data/serviceData";
import {
  buildServiceRequestSummaryText,
  getServiceBookingFormatHints,
  type ServiceBookingValues,
} from "@/src/lib/agencyHelpers";
import { buildMailtoHref } from "@/src/lib/bookingValidation";
import { addEnquiry } from "@/src/lib/studioStore";
import { BookingConfirmationButton } from "@/src/components/ui/booking-confirmation-button";

interface UploadedReferenceItem {
  id: string;
  file: File;
  previewUrl: string | null;
}

interface ServiceBookingViewProps {
  initialServiceId?: string;
  onBackToPortfolio: () => void;
}

export function ServiceBookingView({
  initialServiceId,
  onBackToPortfolio,
}: ServiceBookingViewProps) {
  const { serviceBooking, brandTitle } = BOOKING_PAGE_CONTENT;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const validInitialService = useMemo(() => {
    if (!initialServiceId) return [];
    const exists = BOOKABLE_SERVICES.some((s) => s.id === initialServiceId);
    return exists ? [initialServiceId] : [];
  }, [initialServiceId]);

  const [values, setValues] = useState<ServiceBookingValues>({
    selectedServiceIds: validInitialService,
    projectBrief: "",
    customRequestNote: "",
    fullName: "",
    email: "",
    phone: "",
    referenceFileNames: [],
  });

  const [uploads, setUploads] = useState<UploadedReferenceItem[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Sync pre-selected service when deep-linked from capabilities / case studies
  useEffect(() => {
    if (!initialServiceId) return;
    if (!BOOKABLE_SERVICES.some((s) => s.id === initialServiceId)) return;
    setValues((prev) =>
      prev.selectedServiceIds.includes(initialServiceId)
        ? prev
        : { ...prev, selectedServiceIds: [...prev.selectedServiceIds, initialServiceId] }
    );
  }, [initialServiceId]);

  // Keep referenceFileNames synced with local uploads
  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      referenceFileNames: uploads.map((u) => u.file.name),
    }));
  }, [uploads]);

  // Revoke object URLs on unmount to avoid leaks
  const uploadsRef = useRef<UploadedReferenceItem[]>([]);
  uploadsRef.current = uploads;
  useEffect(() => {
    return () => {
      uploadsRef.current.forEach((u) => {
        if (u.previewUrl) URL.revokeObjectURL(u.previewUrl);
      });
    };
  }, []);

  const formatHints = useMemo(() => getServiceBookingFormatHints(values), [values]);
  const isCustomSelected = values.selectedServiceIds.includes("custom-on-demand");

  const toggleService = (serviceId: string) => {
    setValues((prev) => {
      const exists = prev.selectedServiceIds.includes(serviceId);
      return {
        ...prev,
        selectedServiceIds: exists
          ? prev.selectedServiceIds.filter((id) => id !== serviceId)
          : [...prev.selectedServiceIds, serviceId],
      };
    });
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const added: UploadedReferenceItem[] = Array.from(fileList).map((file, idx) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
      file,
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
    }));

    setUploads((prev) => [...prev, ...added]);
    e.target.value = "";
  };

  const handleRemoveUpload = (id: string) => {
    setUploads((prev) => {
      const target = prev.find((u) => u.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((u) => u.id !== id);
    });
  };

  const handleReset = () => {
    uploads.forEach((u) => {
      if (u.previewUrl) URL.revokeObjectURL(u.previewUrl);
    });
    setUploads([]);
    setValues({
      selectedServiceIds: [],
      projectBrief: "",
      customRequestNote: "",
      fullName: "",
      email: "",
      phone: "",
      referenceFileNames: [],
    });
    setSubmitted(false);
    setCopied(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const summaryText = buildServiceRequestSummaryText(values);
  const mailtoSubject = values.fullName.trim()
    ? `${serviceBooking.confirmation.emailSubjectPrefix} — ${values.fullName.trim()}`
    : serviceBooking.confirmation.emailSubjectPrefix;
  const mailtoHref = buildMailtoHref(mailtoSubject, summaryText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  if (submitted) {
    const { confirmation } = serviceBooking;
    return (
      <section
        aria-label="Service enquiry prepared confirmation"
        className="px-5 sm:px-10 max-w-4xl mx-auto pb-16 pt-2"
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
                {brandTitle}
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
                onClick={handleReset}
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

  const { sections, fields, submitArea } = serviceBooking;

  return (
    <form
      noValidate
      onSubmit={(e) => e.preventDefault()}
      className="px-5 sm:px-10 max-w-4xl mx-auto space-y-6"
      aria-label={serviceBooking.heading}
    >
      {/* 01 — Multi-Category Service Selection */}
      <section
        id="service-selection"
        aria-labelledby="heading-service-selection"
        className="rounded-2xl border border-[#0E0F14]/14 bg-white p-5 sm:p-8 shadow-sm space-y-5"
      >
        <div className="border-b border-[#0E0F14]/12 pb-4 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#2A44F5]">
            Section {sections.services.number}
          </div>
          <h2
            id="heading-service-selection"
            className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            {sections.services.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#0E0F14]/68 leading-relaxed">
            {sections.services.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {BOOKABLE_SERVICES.map((service) => {
            const isSelected = values.selectedServiceIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleService(service.id)}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                  isSelected
                    ? "bg-[#0E0F14] border-[#0E0F14] text-white"
                    : service.isCustom
                    ? "bg-[#2A44F5]/6 border-[#2A44F5]/40 text-[#0E0F14] hover:border-[#2A44F5]"
                    : "bg-[#F0F1FA]/80 border-[#0E0F14]/14 text-[#0E0F14] hover:border-[#2A44F5]"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div
                    className={`text-[9.5px] font-mono uppercase tracking-[0.16em] ${
                      isSelected ? "text-[#42D4E8]" : "text-[#2A44F5]"
                    }`}
                  >
                    {service.groupLabel}
                  </div>
                  <div className="text-sm font-semibold leading-snug">{service.label}</div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? "text-white/75" : "text-[#0E0F14]/68"
                    }`}
                  >
                    {service.shortDescription}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                    isSelected
                      ? "bg-[#2A44F5] border-[#2A44F5] text-white"
                      : "border-[#0E0F14]/25"
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3" />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom / On-Demand note box when selected */}
        {isCustomSelected && (
          <div className="pt-2">
            <label
              htmlFor="service-custom-note"
              className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
            >
              {fields.customNote.label}{" "}
              <span className="text-[#0E0F14]/45 font-normal">
                {fields.customNote.optionalTag}
              </span>
            </label>
            <textarea
              id="service-custom-note"
              rows={2}
              value={values.customRequestNote}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, customRequestNote: e.target.value }))
              }
              placeholder={fields.customNote.placeholder}
              className="w-full rounded-lg border border-[#2A44F5]/40 bg-[#F0F1FA]/70 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/42 focus:outline-none focus:border-[#2A44F5]"
            />
          </div>
        )}
      </section>

      {/* 02 — Simple Details & Brief (phone optional) */}
      <section
        id="service-details"
        aria-labelledby="heading-service-details"
        className="rounded-2xl border border-[#0E0F14]/14 bg-white p-5 sm:p-8 shadow-sm space-y-5"
      >
        <div className="border-b border-[#0E0F14]/12 pb-4 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#2A44F5]">
            Section {sections.details.number}
          </div>
          <h2
            id="heading-service-details"
            className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            {sections.details.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#0E0F14]/68 leading-relaxed">
            {sections.details.subtitle}
          </p>
        </div>

        <div>
          <label
            htmlFor="service-brief"
            className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
          >
            {fields.projectBrief.label}{" "}
            <span className="text-[#0E0F14]/45 font-normal">
              {fields.projectBrief.optionalTag}
            </span>
          </label>
          <textarea
            id="service-brief"
            rows={3}
            value={values.projectBrief}
            onChange={(e) => setValues((prev) => ({ ...prev, projectBrief: e.target.value }))}
            placeholder={fields.projectBrief.placeholder}
            className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="service-full-name"
              className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
            >
              {fields.fullName.label}{" "}
              <span className="text-[#0E0F14]/45 font-normal">{fields.fullName.optionalTag}</span>
            </label>
            <input
              id="service-full-name"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => setValues((prev) => ({ ...prev, fullName: e.target.value }))}
              placeholder={fields.fullName.placeholder}
              className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="service-email"
              className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
            >
              {fields.email.label}{" "}
              <span className="text-[#0E0F14]/45 font-normal">{fields.email.optionalTag}</span>
            </label>
            <input
              id="service-email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
              placeholder={fields.email.placeholder}
              className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
            />
            {formatHints.email && (
              <p className="mt-1 text-[11px] text-[#1F34C9]">{formatHints.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="service-phone"
              className="block text-xs font-semibold text-[#0E0F14] mb-1.5"
            >
              {fields.phone.label}{" "}
              <span className="text-[#0E0F14]/45 font-normal">{fields.phone.optionalTag}</span>
            </label>
            <input
              id="service-phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => setValues((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder={fields.phone.placeholder}
              className="w-full rounded-lg border border-[#0E0F14]/18 bg-[#F0F1FA]/60 px-3.5 py-2.5 text-sm text-[#0E0F14] placeholder:text-[#0E0F14]/40 focus:outline-none focus:border-[#2A44F5] focus:bg-white"
            />
          </div>
        </div>
      </section>

      {/* 03 — Client-Side Image & Reference File Uploads */}
      <section
        id="service-references"
        aria-labelledby="heading-service-references"
        className="rounded-2xl border border-[#0E0F14]/14 bg-white p-5 sm:p-8 shadow-sm space-y-5"
      >
        <div className="border-b border-[#0E0F14]/12 pb-4 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#2A44F5]">
            Section {sections.references.number}
          </div>
          <h2
            id="heading-service-references"
            className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            {sections.references.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#0E0F14]/68 leading-relaxed">
            {sections.references.subtitle}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              id="service-reference-upload"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt,.zip"
              onChange={handleFilesSelected}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-[#2A44F5] bg-[#2A44F5]/6 text-xs font-semibold text-[#1F34C9] hover:bg-[#2A44F5] hover:text-white transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{fields.uploads.buttonLabel}</span>
            </button>

            <span className="text-[11px] text-[#0E0F14]/60 max-w-md leading-snug">
              {fields.uploads.helperText}
            </span>
          </div>

          {uploads.length === 0 ? (
            <p className="text-xs text-[#0E0F14]/48 font-mono">{fields.uploads.emptyLabel}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {uploads.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-[#0E0F14]/14 bg-[#F0F1FA] p-2.5"
                >
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-12 h-12 rounded-lg object-cover border border-[#0E0F14]/12 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-[#0E0F14] text-white flex items-center justify-center shrink-0">
                      {item.file.type.startsWith("image/") ? (
                        <FileImage className="w-5 h-5" />
                      ) : (
                        <Paperclip className="w-4 h-4" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#0E0F14] truncate">
                      {item.file.name}
                    </div>
                    <div className="text-[10px] font-mono text-[#0E0F14]/52 tabular-nums">
                      {(item.file.size / 1024).toFixed(1)} KB · Local Preview
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveUpload(item.id)}
                    aria-label={`${fields.uploads.removeAriaPrefix} ${item.file.name}`}
                    className="p-2 rounded-lg text-[#0E0F14]/55 hover:text-[#2A44F5] hover:bg-white transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Honest Disclosure & Animated Submit Action */}
        <div className="pt-5 border-t border-[#0E0F14]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[11px] text-[#0E0F14]/68 leading-relaxed max-w-md">
            {submitArea.statusPrefix}{" "}
            <strong className="text-[#0E0F14]">{submitArea.statusValue}</strong>.{" "}
            {submitArea.statusSuffix}
          </p>

          <BookingConfirmationButton
            mode="service"
            copyOverride={submitArea.buttonCopy}
            onBeforeStart={() => true}
            onComplete={() => {
              const serviceLabels = values.selectedServiceIds
                .map(
                  (id) => BOOKABLE_SERVICES.find((s) => s.id === id)?.label ?? id
                );
              addEnquiry({
                type: "service",
                fullName: values.fullName.trim(),
                email: values.email.trim(),
                phone: values.phone.trim(),
                selectedServices: serviceLabels,
                projectBrief: values.projectBrief.trim(),
                customRequestNote: values.customRequestNote.trim(),
                referenceFileNames: [...values.referenceFileNames],
              });
              setSubmitted(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </section>
    </form>
  );
}
