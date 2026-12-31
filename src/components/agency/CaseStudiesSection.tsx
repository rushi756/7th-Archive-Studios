"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import {
  CASE_STUDY_FILTERS,
  CONTENT_CREATION_CASE_STUDY,
  PORTFOLIO_CONFIG,
  type CaseStudyFilter,
  type SkillChapterData,
} from "@/src/data/portfolioData";
import { filterCaseStudies } from "@/src/lib/agencyHelpers";
import { ShowcaseLightboxModal } from "@/src/components/portfolio/ProjectShowcase";

interface CaseStudiesSectionProps {
  onSelectChapter: (stageIndex: number) => void;
  onBookService: (serviceId?: string) => void;
}

const CATEGORY_TO_SERVICE_ID: Record<Exclude<CaseStudyFilter, "All Work">, string> = {
  "Video Editing": "video-editing",
  "Reel Editing": "reel-editing",
  "Motion Graphics": "motion-graphics",
  Typography: "typography",
  "Web Design": "web-design",
  "Content Creation": "content-creation",
};

export function CaseStudiesSection({
  onSelectChapter,
  onBookService,
}: CaseStudiesSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CaseStudyFilter>("All Work");
  const [activeModalChapter, setActiveModalChapter] = useState<SkillChapterData | null>(null);

  const allCaseStudies = useMemo(() => {
    const entries = [...PORTFOLIO_CONFIG.chapters, CONTENT_CREATION_CASE_STUDY];
    return entries.map((ch) => ({
      id: ch.id,
      category: ch.showcase.category,
      chapter: ch,
    }));
  }, []);

  const filteredStudies = useMemo(
    () => filterCaseStudies(allCaseStudies, activeFilter),
    [allCaseStudies, activeFilter]
  );

  return (
    <section
      id="case-studies"
      aria-labelledby="heading-case-studies"
      className="relative w-full bg-[#FAF8F2] text-[#171613] py-20 sm:py-28 px-5 sm:px-10 border-t border-[#171613]/12"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header & Filter Bar */}
        <div className="space-y-7 border-b border-[#171613]/14 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="text-[10.5px] font-mono uppercase tracking-[0.24em] text-[#B96535]">
                Selected Case Studies · Archive Index
              </div>
              <h2
                id="heading-case-studies"
                className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.03] text-[#171613]"
                style={{ fontFamily: "var(--font-serif-editorial)", textWrap: "balance" }}
              >
                Explore work by discipline.
              </h2>
            </div>

            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#171613]/58 tabular-nums">
              Showing {filteredStudies.length} of {allCaseStudies.length} Studies
            </div>
          </div>

          {/* Smooth Client-Side Category Filters (No Page Reload) */}
          <div
            role="tablist"
            aria-label="Filter case studies by category"
            className="flex flex-wrap items-center gap-2"
          >
            {CASE_STUDY_FILTERS.map((category) => {
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#171613] border-[#171613] text-[#FAF8F2]"
                      : "bg-[#F2EDE4]/70 border-[#171613]/15 text-[#171613]/80 hover:border-[#B96535] hover:text-[#B96535]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtered Case Studies Grid */}
        <div
          key={activeFilter}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 animate-[fadeIn_280ms_ease-out]"
        >
          {filteredStudies.map(({ chapter }) => {
            const { showcase } = chapter;
            const serviceId = CATEGORY_TO_SERVICE_ID[showcase.category];

            return (
              <article
                key={chapter.id}
                data-case-study-category={showcase.category}
                className="group rounded-2xl border border-[#171613]/14 bg-[#F2EDE4]/55 overflow-hidden flex flex-col transition-colors hover:border-[#B96535]/60"
              >
                {/* Visual Preview */}
                <button
                  type="button"
                  onClick={() => setActiveModalChapter(chapter)}
                  aria-label={`Inspect ${showcase.projectTitle} case study`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#171613] cursor-pointer text-left block"
                >
                  <img
                    src={showcase.mediaImage}
                    alt={showcase.projectTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[#FAF8F2]">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em]">
                      {showcase.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-black/50 px-2 py-1 rounded">
                      <Maximize2 className="w-3 h-3" />
                      <span>Inspect</span>
                    </span>
                  </div>
                </button>

                {/* Editorial Case Study Details */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#B96535]">
                      Study {chapter.number} · {showcase.aspect}
                    </div>
                    <h3
                      className="text-xl font-medium text-[#171613] leading-snug"
                      style={{ fontFamily: "var(--font-serif-editorial)" }}
                    >
                      {showcase.projectTitle}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#171613]/75 leading-relaxed">
                      {showcase.description}
                    </p>

                    {showcase.creativeChallenge && (
                      <div className="border-t border-[#171613]/10 pt-2.5 text-xs space-y-0.5">
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#171613]/52 block">
                          Creative Focus
                        </span>
                        <p className="text-[#171613]/78 leading-snug">
                          {showcase.creativeChallenge}
                        </p>
                      </div>
                    )}

                    {showcase.deliverables && showcase.deliverables.length > 0 && (
                      <div className="text-[11px] text-[#171613]/68 leading-relaxed">
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#171613]/52 mr-1.5">
                          Deliverables:
                        </span>
                        <span>{showcase.deliverables.join(" · ")}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#171613]/12 flex items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => onSelectChapter(chapter.stageIndex)}
                      className="text-[#171613]/75 hover:text-[#171613] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Open in Book
                    </button>

                    <button
                      type="button"
                      onClick={() => onBookService(serviceId)}
                      className="inline-flex items-center gap-1 font-semibold text-[#B96535] hover:text-[#8C431C] cursor-pointer whitespace-nowrap"
                    >
                      <span>Book Similar</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ShowcaseLightboxModal
        chapter={activeModalChapter}
        onClose={() => setActiveModalChapter(null)}
      />
    </section>
  );
}
