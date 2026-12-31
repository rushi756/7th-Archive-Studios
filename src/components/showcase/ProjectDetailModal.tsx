"use client";

import { useEffect } from "react";
import { ArrowRight, X } from "lucide-react";
import { getVideoEmbedUrl, type AdminProjectItem } from "@/src/lib/studioStore";

export type ShowcaseProjectItem = AdminProjectItem;

interface ProjectDetailModalProps {
  project: ShowcaseProjectItem | null;
  onClose: () => void;
  onBookService: () => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onBookService,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const embed = getVideoEmbedUrl(project.videoUrl ?? "");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
      className="fixed inset-0 z-[70] bg-[#08090E]/80 backdrop-blur-lg flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#F0F1FA] text-[#0E0F14] shadow-[0_32px_90px_rgba(0,0,0,0.45)] border border-[#0E0F14]/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0E0F14]">
          {embed.kind === "iframe" ? (
            <iframe
              src={embed.src}
              title={project.title}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          ) : embed.kind === "direct" ? (
            <video
              src={embed.src}
              controls
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <>
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
              <div className="absolute bottom-5 left-6 right-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/90">
                {project.tags}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/90 text-[#0E0F14] hover:bg-[#2A44F5] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
          <div className="space-y-3">
            <h3
              className="text-3xl sm:text-4xl font-bold tracking-[-0.035em] leading-[1.02]"
              style={{ fontFamily: "var(--font-display-agency)" }}
            >
              {project.title}
            </h3>
            <p className="text-sm sm:text-base text-[#0E0F14]/75 leading-relaxed max-w-2xl">
              {project.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#0E0F14]/12">
            <div className="space-y-2">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#2A44F5]">
                Creative Approach
              </div>
              <p className="text-sm text-[#0E0F14]/78 leading-relaxed">
                {project.approach}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#0E0F14]/50 mb-1">
                  Role
                </div>
                <div className="text-sm font-medium">{project.role}</div>
              </div>

              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#0E0F14]/50 mb-2">
                  Deliverables
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.deliverables.map((item) => (
                    <span
                      key={item}
                      className="px-3 py-1 rounded-full bg-white border border-[#0E0F14]/10 text-[11px] font-medium text-[#0E0F14]/80"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#0E0F14]/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#0E0F14]/55">
              {project.tools.map((tool) => (
                <span key={tool} className="px-2.5 py-1 rounded bg-[#0E0F14]/5">
                  {tool}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onBookService();
              }}
              className="px-6 py-3 rounded-full bg-[#0E0F14] text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:bg-[#2A44F5] transition-colors cursor-pointer"
            >
              <span>Start a Similar Project</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
