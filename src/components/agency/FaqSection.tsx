"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import { FAQ_ITEMS } from "@/src/data/faqData";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section
      id="faq"
      aria-labelledby="heading-agency-faq"
      className="relative w-full bg-white text-[#0E0F14] py-20 sm:py-24 px-5 sm:px-10 border-t border-[#0E0F14]/10"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-4 space-y-3">
          <div className="text-[10.5px] font-mono uppercase tracking-[0.24em] text-[#2A44F5]">
            {AGENCY_CONFIG.name} · Info
          </div>
          <h2
            id="heading-agency-faq"
            className="text-3xl sm:text-4xl font-bold tracking-[-0.035em] leading-[1.02] text-[#0E0F14]"
            style={{ fontFamily: "var(--font-display-agency)" }}
          >
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#0E0F14]/65 leading-relaxed">
            Straightforward answers on how services, enquiries, references, and discovery calls work with the studio.
          </p>
        </div>

        <div className="lg:col-span-8 border-t border-[#0E0F14]/14 divide-y divide-[#0E0F14]/12">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;
            return (
              <div key={item.id} className="py-1">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span
                      className="text-base sm:text-lg font-semibold tracking-[-0.015em] text-[#0E0F14] group-hover:text-[#2A44F5] transition-colors leading-snug"
                      style={{ fontFamily: "var(--font-display-agency)" }}
                    >
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full border border-[#0E0F14]/16 flex items-center justify-center shrink-0 text-[#0E0F14]/75 group-hover:border-[#2A44F5] group-hover:text-[#2A44F5] transition-colors"
                    >
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 pr-10 text-xs sm:text-sm text-[#0E0F14]/72 leading-relaxed"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
