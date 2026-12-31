"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/src/data/portfolioData";

interface ContactSectionProps {
  onCloseBook?: () => void;
  onNavigateBook?: (type?: "service" | "meeting") => void;
}

export function ContactLeftPage({ onJumpToStage }: { onJumpToStage: (stage: number) => void }) {
  const { owner, chapters } = PORTFOLIO_CONFIG;

  return (
    <div className="h-full flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between border-b border-[#171613]/12 pb-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#171613]/55">
        <span>Portfolio Summary</span>
        <span className="tabular-nums">{owner.passportNumber}</span>
      </div>

      <div className="space-y-3">
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#B96535]">
          Verified Disciplines
        </div>
        <h3
          className="text-2xl sm:text-3xl font-medium text-[#171613] leading-tight"
          style={{ fontFamily: "var(--font-serif-editorial)" }}
        >
          Your story, crafted with intention.
        </h3>
        <p className="text-xs text-[#171613]/75 leading-relaxed">
          {owner.aboutSummary}
        </p>
      </div>

      {/* Chapter Stamp Quick Jumpers (mirrors the passport stamp grid in video 00:15) */}
      <div className="space-y-2 border-t border-[#171613]/12 pt-3">
        <div className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#171613]/55">
          Revisit Any Chapter
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onJumpToStage(ch.stageIndex)}
              className="flex items-center justify-between px-2.5 py-1.5 rounded border border-[#171613]/12 bg-[#FAF8F2] hover:border-[#B96535] hover:text-[#B96535] transition-colors text-left text-xs cursor-pointer"
            >
              <span className="font-medium">
                <span className="font-mono text-[10px] text-[#B96535] mr-2">{ch.number}.</span>
                {ch.title}
              </span>
              <span className="text-[10px] font-mono text-[#171613]/50">Pages {ch.stageIndex * 2 + 1}–{ch.stageIndex * 2 + 2}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Studio Archive Footer */}
      <div className="border-t border-[#171613]/12 pt-2 font-mono text-[9px] tracking-[0.14em] text-[#171613]/45 truncate">
        7TH&lt;ARCHIVE&lt;STUDIOS&lt;&lt;CREATIVE&lt;AGENCY&lt;&lt;2026
      </div>
    </div>
  );
}

export function ContactRightPage({ onCloseBook, onNavigateBook }: ContactSectionProps) {
  const { contact, year } = PORTFOLIO_CONFIG;
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="h-full flex flex-col justify-between gap-2 relative">
      <div className="flex items-center justify-between border-b border-[#171613]/12 pb-1.5 text-[9.5px] font-mono uppercase tracking-[0.2em] text-[#171613]/55">
        <span>Final Spread</span>
        <span>Contact &amp; Booking</span>
      </div>

      <div className="space-y-1.5">
        <h2
          className="text-xl sm:text-[27px] font-bold tracking-tight leading-[0.98] text-[#B96535]"
          style={{ fontFamily: "var(--font-serif-editorial)" }}
        >
          {contact.headline}
        </h2>
        <p className="text-[11px] sm:text-xs text-[#171613]/80 leading-snug max-w-sm">
          {contact.supportingMessage}
        </p>
      </div>

      {/* Approved Contact Channels ONLY (Instagram & Email) + Booking CTAs */}
      <div className="space-y-2 border-y border-[#171613]/12 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {onNavigateBook && (
            <>
              <button
                type="button"
                onClick={() => onNavigateBook("service")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#171613] text-[#FAF8F2] text-xs font-medium hover:bg-[#B96535] transition-colors cursor-pointer"
              >
                <span>Book a Service</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateBook("meeting")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B96535] text-[#FAF8F2] text-xs font-medium hover:bg-[#8C431C] transition-colors cursor-pointer"
              >
                <span>Book a Meet</span>
              </button>
            </>
          )}

          <a
            href={`mailto:${contact.email}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#171613]/15 bg-[#FAF8F2] text-[#171613] text-xs font-medium hover:border-[#B96535] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#171613]/15 bg-[#FAF8F2] text-[11px] font-medium text-[#171613] hover:border-[#B96535] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-[#B96535]" /> : <Copy className="w-3 h-3" />}
            <span className="truncate max-w-[140px]">{copied ? "Copied Email" : contact.email}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5 pt-1">
          {contact.otherLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-2.5 py-1.5 rounded border border-[#171613]/10 hover:border-[#B96535] text-xs transition-colors"
            >
              <span className="font-semibold text-[#171613]">{link.label}</span>
              <span className="text-[11px] text-[#171613]/65 inline-flex items-center gap-1">
                <span>{link.handle}</span>
                <ArrowUpRight className="w-3 h-3 text-[#B96535]" />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Stamp + Gold Foil 2026 Seal + Signature + Close Book CTA */}
      <div className="flex items-end justify-between gap-2 pb-0.5">
        <div className="space-y-1">
          <div className="inline-block border-2 border-[#171613]/75 rounded-full px-2.5 py-0.5 -rotate-2 font-mono text-[8.5px] font-bold tracking-[0.14em] uppercase text-[#171613]">
            OPEN FOR ENQUIRIES
          </div>
          <div
            className="text-sm font-medium text-[#171613] tracking-wide"
            style={{ fontFamily: "var(--font-serif-editorial)" }}
          >
            {contact.signature}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onCloseBook && (
            <button
              type="button"
              onClick={onCloseBook}
              className="px-2.5 py-1 rounded-md border border-[#B96535] text-[#B96535] hover:bg-[#B96535] hover:text-[#FAF8F2] text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Close Book →
            </button>
          )}
          {/* Gold Embossed Foil Seal */}
          <div
            aria-label={`Studio Seal ${year}`}
            className="w-11 h-11 rounded-full flex flex-col items-center justify-center text-[#3D2A06] font-mono font-bold shadow-inner shrink-0 border border-[#B88928]/60"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, #F7E19C 0%, #DFB555 55%, #AA7D24 100%)",
            }}
          >
            <span className="text-[6.5px] tracking-widest uppercase">SEAL</span>
            <span className="text-[10px] leading-none tabular-nums">{year}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
