"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Play } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/src/data/portfolioData";
import { ShowreelModal } from "@/src/components/showcase/ShowreelModal";
import {
  ProjectDetailModal,
  type ShowcaseProjectItem,
} from "@/src/components/showcase/ProjectDetailModal";

gsap.registerPlugin(ScrollTrigger);

interface AgencyShowcaseProps {
  onNavigateBook: (type: "service" | "meeting", serviceId?: string) => void;
  onScrollToSection: (sectionId: string) => void;
  onHeaderStateChange?: (state: { visible: boolean; darkMode: boolean }) => void;
}

const SHOWCASE_PROJECTS: ShowcaseProjectItem[] = [
  {
    id: "atelier-web",
    title: "Atelier Web System",
    tags: "CONCEPT • WEB • DESIGN • 3D",
    category: "Web Design",
    image: "/assets/images/showcase_web_design_1797585032480.jpg",
    description: PORTFOLIO_CONFIG.chapters[4].showcase.description,
    approach: PORTFOLIO_CONFIG.chapters[4].showcase.approach,
    role: PORTFOLIO_CONFIG.chapters[4].showcase.role,
    tools: PORTFOLIO_CONFIG.chapters[4].showcase.tools,
    deliverables:
      PORTFOLIO_CONFIG.chapters[4].showcase.deliverables ?? [
        "Responsive Web Layout",
        "Interactive System",
      ],
  },
  {
    id: "orbital-motion",
    title: "Orbital Kinetic Study",
    tags: "MOTION • 3D • SHADERS • VFX",
    category: "Motion Graphics",
    image: "/assets/images/showcase_motion_graphics_1797585031984.jpg",
    description: PORTFOLIO_CONFIG.chapters[2].showcase.description,
    approach: PORTFOLIO_CONFIG.chapters[2].showcase.approach,
    role: PORTFOLIO_CONFIG.chapters[2].showcase.role,
    tools: PORTFOLIO_CONFIG.chapters[2].showcase.tools,
    deliverables:
      PORTFOLIO_CONFIG.chapters[2].showcase.deliverables ?? [
        "3D Motion Loop",
        "Lighting Pass",
      ],
  },
  {
    id: "golden-hour",
    title: "Golden Hour Horizon",
    tags: "VIDEO • COLOR • SOUND • EDIT",
    category: "Video Editing",
    image: "/assets/images/showcase_video_editing_1797585028715.jpg",
    description: PORTFOLIO_CONFIG.chapters[0].showcase.description,
    approach: PORTFOLIO_CONFIG.chapters[0].showcase.approach,
    role: PORTFOLIO_CONFIG.chapters[0].showcase.role,
    tools: PORTFOLIO_CONFIG.chapters[0].showcase.tools,
    deliverables:
      PORTFOLIO_CONFIG.chapters[0].showcase.deliverables ?? [
        "16:9 Master Cut",
        "Color Grade",
      ],
  },
  {
    id: "nocturne-reel",
    title: "Nocturne Motion",
    tags: "REELS • PACING • SFX • SOCIAL",
    category: "Reel Editing",
    image: "/assets/images/showcase_reel_editing_1797585032648.jpg",
    description: PORTFOLIO_CONFIG.chapters[1].showcase.description,
    approach: PORTFOLIO_CONFIG.chapters[1].showcase.approach,
    role: PORTFOLIO_CONFIG.chapters[1].showcase.role,
    tools: PORTFOLIO_CONFIG.chapters[1].showcase.tools,
    deliverables:
      PORTFOLIO_CONFIG.chapters[1].showcase.deliverables ?? [
        "Vertical Reel Edit",
        "Foley Mix",
      ],
  },
  {
    id: "raum-form",
    title: "Raum & Form Monograph",
    tags: "BRAND • TYPE • PRINT • KINETIC",
    category: "Typography",
    image: "/assets/images/showcase_typography_poster_1797585032008.jpg",
    description: PORTFOLIO_CONFIG.chapters[3].showcase.description,
    approach: PORTFOLIO_CONFIG.chapters[3].showcase.approach,
    role: PORTFOLIO_CONFIG.chapters[3].showcase.role,
    tools: PORTFOLIO_CONFIG.chapters[3].showcase.tools,
    deliverables:
      PORTFOLIO_CONFIG.chapters[3].showcase.deliverables ?? [
        "Poster System",
        "Type Hierarchy",
      ],
  },
  {
    id: "social-direction",
    title: "Multi-Page Social Direction",
    tags: "CONTENT • STRATEGY • GRID • REELS",
    category: "Content Creation",
    image: "/assets/images/anshul_profile_editorial_1797585030585.jpg",
    description:
      "An editorial social content framework coordinating visual tone, reel rhythm, and carousel grid consistency across multiple creative Instagram channels.",
    approach:
      "Defined modular color moods, cover typography anchors, and repeatable weekly content formats per page so feeds hold distinct visual authority.",
    role: "Content Direction & Social Systems",
    tools: ["Figma", "Premiere Pro", "After Effects"],
    deliverables: [
      "Visual Direction Grid",
      "Reel Format Templates",
      "Content Calendar",
    ],
  },
];

export function AgencyShowcase({
  onNavigateBook,
  onScrollToSection,
  onHeaderStateChange,
}: AgencyShowcaseProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const introSectionRef = useRef<HTMLElement | null>(null);
  const blueRibbonRef = useRef<SVGPathElement | null>(null);

  const showreelSectionRef = useRef<HTMLElement | null>(null);
  const showreelCardRef = useRef<HTMLDivElement | null>(null);
  const showreelLabelRef = useRef<HTMLDivElement | null>(null);

  const [showreelOpen, setShowreelOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ShowcaseProjectItem | null>(
    null
  );
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const headerStateRef = useRef({ visible: false, darkMode: false });

  const emitHeaderState = (next: { visible: boolean; darkMode: boolean }) => {
    if (
      next.visible !== headerStateRef.current.visible ||
      next.darkMode !== headerStateRef.current.darkMode
    ) {
      headerStateRef.current = next;
      onHeaderStateChange?.(next);
    }
  };

  const filters = useMemo(
    () => [
      "All",
      "Web Design",
      "Motion Graphics",
      "Video Editing",
      "Reel Editing",
      "Typography",
      "Content Creation",
    ],
    []
  );

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return SHOWCASE_PROJECTS;
    return SHOWCASE_PROJECTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // Header visibility across the showcase section
      if (rootRef.current) {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top 65%",
          end: "bottom top",
          onEnter: () => emitHeaderState({ visible: true, darkMode: false }),
          onEnterBack: () => emitHeaderState({ visible: true, darkMode: false }),
          onLeaveBack: () => emitHeaderState({ visible: false, darkMode: false }),
          onLeave: () => emitHeaderState({ visible: true, darkMode: false }),
        });
      }

      // Section 1: Royal-blue curved SVG ribbon drawn on scroll
      if (blueRibbonRef.current && introSectionRef.current) {
        const path = blueRibbonRef.current;
        const length = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: prefersReduced ? 0 : length,
        });
        if (!prefersReduced) {
          gsap.to(path, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: introSectionRef.current,
              start: "top 82%",
              end: "bottom 35%",
              scrub: 1,
            },
          });
        }
      }

      // Section 2: Skewed Video Card -> Straight Full-Width Showreel
      if (showreelCardRef.current && showreelSectionRef.current) {
        if (prefersReduced) {
          gsap.set(showreelCardRef.current, {
            rotateZ: 0,
            skewX: 0,
            rotateX: 0,
            scale: 1,
          });
        } else {
          gsap.fromTo(
            showreelCardRef.current,
            {
              rotateZ: -6,
              skewX: -6,
              rotateX: 10,
              scale: 0.78,
              y: 36,
              transformPerspective: 1400,
              transformOrigin: "50% 50%",
            },
            {
              rotateZ: 0,
              skewX: 0,
              rotateX: 0,
              scale: 1,
              y: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: showreelSectionRef.current,
                start: "top 86%",
                end: "center 46%",
                scrub: 1,
              },
            }
          );

          if (showreelLabelRef.current) {
            gsap.fromTo(
              showreelLabelRef.current,
              { opacity: 0.35, scale: 0.88 },
              {
                opacity: 1,
                scale: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: showreelSectionRef.current,
                  start: "top 72%",
                  end: "center 45%",
                  scrub: 1,
                },
              }
            );
          }
        }
      }
    }, rootRef);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      id="agency-showcase"
      className="relative w-full bg-[#F0F1FA] text-[#0E0F14] overflow-x-clip"
    >
      {/* ────────────────────────────────────────────────────────────
          SECTION 1: Intro Statement & Scroll-Drawn Royal-Blue Ribbon
      ──────────────────────────────────────────────────────────── */}
      <section
        ref={introSectionRef}
        id="agency-intro"
        aria-labelledby="heading-agency-intro"
        className="relative w-full min-h-[92vh] flex flex-col justify-between px-5 sm:px-10 lg:px-16 pt-28 sm:pt-36 pb-16 sm:pb-24 overflow-hidden"
      >
        {/* Scroll-Drawn Thick Royal-Blue SVG Curved Ribbon (#2A44F5) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
        >
          <path
            ref={blueRibbonRef}
            d="M -140 760 C 120 620, 290 120, 620 260 C 900 378, 720 790, 1080 680 C 1340 600, 1380 180, 1740 120"
            stroke="#2A44F5"
            strokeWidth="76"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative z-10 max-w-[1520px] w-full mx-auto flex-1 flex flex-col justify-between gap-16 sm:gap-24">
          {/* Massive Left-Aligned Display Headline */}
          <div className="max-w-5xl">
            <h2
              id="heading-agency-intro"
              className="text-[clamp(3.15rem,8.4vw,7.8rem)] font-bold tracking-[-0.045em] leading-[0.92] text-[#0E0F14]"
              style={{
                fontFamily: "var(--font-display-agency)",
                textWrap: "balance",
              }}
            >
              Bold Ideas,
              <br />
              Brought to Life
            </h2>
          </div>

          {/* Right-Aligned Supporting Copy + Pill Button */}
          <div className="self-end w-full max-w-md lg:max-w-lg text-left sm:text-right space-y-6 bg-[#F0F1FA]/72 backdrop-blur-[2px] p-5 sm:p-6 rounded-2xl">
            <p className="text-base sm:text-lg lg:text-[19px] font-medium text-[#0E0F14]/88 leading-[1.48] tracking-[-0.01em]">
              We combine editorial direction, motion craft, interactive web design,
              and kinetic storytelling to build digital work that feels unforgettable
              from the very first scroll.
            </p>

            <div className="flex sm:justify-end">
              <button
                type="button"
                onClick={() => onScrollToSection("process")}
                className="group px-6 py-3 rounded-full bg-[#0E0F14] text-white text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2.5 hover:bg-[#2A44F5] transition-colors duration-300 cursor-pointer"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-white group-hover:scale-125 transition-transform"
                />
                <span>Our Approach</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          SECTION 2: Skewed Video Card to Full-Width Showreel
      ──────────────────────────────────────────────────────────── */}
      <section
        ref={showreelSectionRef}
        id="agency-showreel"
        aria-label="Agency Showreel"
        className="relative w-full px-5 sm:px-10 lg:px-14 py-16 sm:py-28 flex items-center justify-center"
        style={{ perspective: "1600px" }}
      >
        <div
          ref={showreelCardRef}
          className="relative w-full max-w-[1520px] aspect-[16/9] min-h-[300px] sm:min-h-[460px] rounded-[28px] sm:rounded-[38px] overflow-hidden bg-[#0D1020] shadow-[0_32px_90px_rgba(24,30,68,0.22)] cursor-pointer group"
          onClick={() => setShowreelOpen(true)}
          role="button"
          tabIndex={0}
          aria-label="Play Studio Showreel"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setShowreelOpen(true);
            }
          }}
        >
          <img
            src="/assets/images/agency_showreel_hero.jpg"
            alt="7TH ARCHIVE 2026 Showreel"
            className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
          />

          {/* Subtle Atmospheric Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0E1120]/45 via-[#0E1120]/10 to-[#2A44F5]/18" />

          {/* Centered PLAY [Icon] REEL Control */}
          <div
            ref={showreelLabelRef}
            className="absolute inset-0 flex items-center justify-center gap-4 sm:gap-8 lg:gap-12 px-4 select-none"
          >
            <span
              className="text-3xl sm:text-6xl lg:text-8xl font-bold uppercase tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.35)]"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              PLAY
            </span>

            <span className="w-16 h-16 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white text-[#0E0F14] flex items-center justify-center shadow-[0_14px_40px_rgba(0,0,0,0.28)] transition-all duration-500 group-hover:scale-110 group-hover:bg-[#2A44F5] group-hover:text-white">
              <Play className="w-6 h-6 sm:w-9 sm:h-9 fill-current ml-1" />
            </span>

            <span
              className="text-3xl sm:text-6xl lg:text-8xl font-bold uppercase tracking-[-0.03em] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.35)]"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              REEL
            </span>
          </div>

          {/* Corner Meta Caption */}
          <div className="hidden sm:flex absolute bottom-6 left-7 right-7 items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-white/85">
            <span>7TH ARCHIVE — 2026</span>
            <span>00:48 · Motion / Web / Film</span>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          SECTION 3: 2-Column Projects Grid
      ──────────────────────────────────────────────────────────── */}
      <section
        id="agency-projects"
        aria-labelledby="heading-agency-projects"
        className="relative w-full px-5 sm:px-10 lg:px-14 pt-20 sm:pt-28 pb-24 sm:pb-32"
      >
        <div className="max-w-[1520px] mx-auto space-y-12 sm:space-y-16">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2A44F5]">
                Selected Work · 01—06
              </div>
              <h2
                id="heading-agency-projects"
                className="text-4xl sm:text-6xl font-bold tracking-[-0.04em] leading-[0.96] text-[#0E0F14]"
                style={{ fontFamily: "var(--font-display-agency)" }}
              >
                Featured Projects
              </h2>
            </div>

            {/* Clean Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3.5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#0E0F14] text-white"
                        : "bg-white/75 text-[#0E0F14]/70 hover:bg-[#0E0F14]/10 hover:text-[#0E0F14]"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Rounded Project Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-14 lg:gap-y-20">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group cursor-pointer flex flex-col"
                onClick={() => setActiveProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveProject(project);
                  }
                }}
              >
                {/* Rounded Showcase Image */}
                <div className="relative aspect-[16/10] w-full rounded-[24px] overflow-hidden bg-[#DDE0EF]">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-[#0E0F14]/0 group-hover:bg-[#0E0F14]/10 transition-colors duration-500" />
                </div>

                {/* Micro-Tags */}
                <div className="mt-5 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] text-[#0E0F14]/55">
                  {project.tags}
                </div>

                {/* Subtle Divider */}
                <div className="my-3 border-t border-[#0E0F14]/14 group-hover:border-[#2A44F5]/45 transition-colors duration-300" />

                {/* Bottom Title + Hover Arrow */}
                <div className="flex items-center justify-between gap-4">
                  <h3
                    className="text-2xl sm:text-[28px] lg:text-3xl font-bold tracking-[-0.03em] text-[#0E0F14] group-hover:text-[#2A44F5] transition-colors duration-300 inline-flex items-center gap-3"
                    style={{ fontFamily: "var(--font-display-agency)" }}
                  >
                    <span>{project.title}</span>
                    <ArrowRight
                      className="w-6 h-6 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 text-[#2A44F5]"
                      aria-hidden="true"
                    />
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Modals */}
      <ShowreelModal open={showreelOpen} onClose={() => setShowreelOpen(false)} />
      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onBookService={() => onNavigateBook("service")}
      />
    </div>
  );
}
