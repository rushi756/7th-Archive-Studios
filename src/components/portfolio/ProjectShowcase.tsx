"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play, X } from "lucide-react";
import type { SkillChapterData } from "@/src/data/portfolioData";

interface ProjectShowcaseProps {
  chapter: SkillChapterData;
  onOpenModal?: (chapter: SkillChapterData) => void;
  isExpanded?: boolean;
  onExpandChange?: (expanded: boolean) => void;
  autoStart?: boolean;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const s = Math.floor(sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function ProjectShowcase({
  chapter,
  onOpenModal,
  isExpanded = false,
  onExpandChange,
  autoStart = false,
}: ProjectShowcaseProps) {
  const { showcase } = chapter;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevExpandedRef = useRef(isExpanded);
  const [isPlaying, setIsPlaying] = useState(autoStart);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(16);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasVideoFile = Boolean(showcase.mediaVideo) && !videoFailed;

  // Reset playback and collapse expansion cleanly if user flips to a different chapter
  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
    setVideoFailed(false);
    setDuration(16);
    setIsPlaying(autoStart);
    setCurrentTime(0);
    if (autoStart && vid && showcase.mediaVideo) {
      void vid.play().catch(() => {
        setVideoFailed(true);
        setIsPlaying(true);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, autoStart]);

  // Collapse triggered externally (e.g., user flipped page) pauses playback cleanly
  useEffect(() => {
    const wasExpanded = prevExpandedRef.current;
    prevExpandedRef.current = isExpanded;
    if (wasExpanded && !isExpanded && isPlaying) {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
      setIsPlaying(false);
    }
  }, [isExpanded, isPlaying]);

  // Kinetic preview timer when no .mp4 file is attached
  useEffect(() => {
    if (hasVideoFile || !isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => Math.min(duration, prev + 0.1));
    }, 100);
    return () => window.clearInterval(interval);
  }, [hasVideoFile, isPlaying, duration]);

  // Restore layout cleanly once kinetic preview reaches duration
  useEffect(() => {
    if (!hasVideoFile && isPlaying && currentTime >= duration) {
      setIsPlaying(false);
      setCurrentTime(0);
      onExpandChange?.(false);
    }
  }, [hasVideoFile, isPlaying, currentTime, duration, onExpandChange]);

  const togglePlay = () => {
    if (hasVideoFile) {
      const vid = videoRef.current;
      if (!vid) return;
      if (vid.paused || vid.ended) {
        if (vid.ended) {
          vid.currentTime = 0;
        }
        void vid.play().catch(() => {
          setVideoFailed(true);
          setIsPlaying(true);
          onExpandChange?.(true);
        });
      } else {
        vid.pause();
      }
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      onExpandChange?.(false);
    } else {
      if (currentTime >= duration) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
      onExpandChange?.(true);
    }
  };

  const handleVideoPlay = () => {
    setIsPlaying(true);
    onExpandChange?.(true);
  };

  const handleVideoPause = () => {
    setIsPlaying(false);
    onExpandChange?.(false);
  };

  const handleVideoEnded = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
    }
    setCurrentTime(0);
    setIsPlaying(false);
    onExpandChange?.(false);
  };

  // Proportional sizing in paused editorial state vs expanded cinematic playback state
  const isVertical = showcase.aspect === "9:16" || showcase.aspect === "3:4";

  const pausedFrameClass =
    showcase.aspect === "9:16"
      ? "aspect-[9/16] max-h-[195px] sm:max-h-[240px] mx-auto w-[114px] sm:w-[146px]"
      : showcase.aspect === "3:4"
      ? "aspect-[3/4] max-h-[195px] sm:max-h-[240px] mx-auto w-[148px] sm:w-[180px]"
      : showcase.aspect === "4:3"
      ? "aspect-[4/3] h-[146px] sm:h-[172px] w-auto max-w-full mx-auto"
      : "aspect-[16/9] h-[144px] sm:h-[168px] w-auto max-w-full mx-auto";

  const expandedFrameClass =
    showcase.aspect === "9:16"
      ? "aspect-[9/16] h-[250px] sm:h-[310px] md:h-full md:max-h-[358px] w-auto max-w-full mx-auto"
      : showcase.aspect === "3:4"
      ? "aspect-[3/4] h-[250px] sm:h-[310px] md:h-full md:max-h-[358px] w-auto max-w-full mx-auto"
      : showcase.aspect === "4:3"
      ? "aspect-[4/3] w-full max-h-[230px] sm:max-h-[310px] md:max-h-full"
      : "aspect-[16/9] w-full max-h-[210px] sm:max-h-[290px] md:max-h-full";

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={`h-full flex flex-col justify-between ${
        isExpanded ? "gap-3" : "gap-1.5 sm:gap-2"
      }`}
      data-showcase-expanded={isExpanded ? "true" : "false"}
    >
      {/* Header Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-[#171613]/12 pb-1.5 sm:pb-2 shrink-0">
        <div className="min-w-0">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#B96535]">
            Chapter {chapter.number} · {isExpanded ? "Cinematic Playback" : "Showcase"}
          </div>
          <h3 className="text-sm sm:text-[15px] font-semibold text-[#171613] leading-snug truncate">
            {showcase.projectTitle}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isExpanded && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Pause video and restore page layout"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#171613] text-[#FAF8F2] text-[10px] font-medium hover:bg-[#B96535] transition-colors cursor-pointer"
            >
              <Pause className="w-2.5 h-2.5 fill-current" />
              <span>Pause</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (videoRef.current && !videoRef.current.paused) {
                videoRef.current.pause();
              }
              onOpenModal?.(chapter);
            }}
            aria-label={`Inspect ${showcase.projectTitle} fullscreen`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#171613]/15 bg-[#FAF8F2] text-[10px] font-medium text-[#171613] hover:border-[#B96535] hover:text-[#B96535] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </button>
        </div>
      </div>

      {/* Main Content Body:
          - Default (paused): Balanced editorial right-page layout
          - Expanded (playing): ~72% Dominant Video on left + ~28% Side Column on right (stacked on mobile) */}
      <div
        className={`flex-1 min-h-0 flex ${
          isExpanded
            ? "flex-col md:flex-row items-center md:items-stretch gap-3 sm:gap-4"
            : isVertical
            ? "flex-col sm:flex-row items-center sm:items-stretch gap-2.5 sm:gap-3"
            : "flex-col gap-1.5 sm:gap-2"
        }`}
      >
        {/* Single HTML5 / Kinetic Media Container (never unmounted between paused/expanded states) */}
        <div
          className={`flex items-center justify-center min-h-0 overflow-hidden ${
            isExpanded
              ? isVertical
                ? "w-full md:w-[72%] bg-[#131210] rounded-xl p-2.5 sm:p-3 border border-[#171613]/20 shadow-lg"
                : "w-full md:w-[72%] my-auto"
              : "shrink-0"
          }`}
        >
          <div
            onClick={togglePlay}
            className={`relative overflow-hidden rounded-lg border border-[#171613]/18 bg-[#171613] cursor-pointer group ${
              isExpanded ? expandedFrameClass : pausedFrameClass
            }`}
          >
            {hasVideoFile ? (
              <video
                ref={videoRef}
                src={showcase.mediaVideo}
                poster={showcase.mediaImage}
                playsInline
                muted
                preload="none"
                aria-label={`${showcase.projectTitle} showcase video`}
                onPlay={handleVideoPlay}
                onPause={handleVideoPause}
                onEnded={handleVideoEnded}
                onError={() => setVideoFailed(true)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => {
                  if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                    setDuration(e.currentTarget.duration);
                  }
                }}
                className="w-full h-full object-contain bg-[#131210]"
              />
            ) : (
              <img
                src={showcase.mediaImage}
                alt={showcase.projectTitle}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform ${
                  isPlaying
                    ? "duration-[4500ms] ease-out scale-[1.08] -translate-y-1"
                    : "duration-500 group-hover:scale-[1.03]"
                }`}
              />
            )}

            {/* Crisp Editorial Poster Cover when real video is resting at 00:00 */}
            {hasVideoFile && !isPlaying && currentTime === 0 && (
              <img
                src={showcase.mediaImage}
                alt={showcase.projectTitle}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            )}

            {/* Interactive Playback Scrim & Controls */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 flex flex-col justify-between p-2.5 pointer-events-none">
              <div className="flex items-center justify-between text-[9px] font-mono text-[#FAF8F2]/90">
                <span className="px-1.5 py-0.5 rounded bg-black/55 tracking-wider uppercase">
                  {showcase.mediaType === "web" ? "UI Reel" : showcase.aspect}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded tracking-wider uppercase tabular-nums transition-colors ${
                    isPlaying ? "bg-[#B96535] text-[#FAF8F2]" : "bg-black/55 text-[#FAF8F2]/85"
                  }`}
                >
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 pointer-events-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlay();
                    }}
                    aria-label={
                      isPlaying
                        ? `Pause ${showcase.projectTitle} video`
                        : `Play ${showcase.projectTitle} video`
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF8F2] text-[#171613] text-[10px] font-semibold shadow-sm hover:bg-[#B96535] hover:text-[#FAF8F2] transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-2.5 h-2.5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>Play Video</span>
                      </>
                    )}
                  </button>

                  {isPlaying && (
                    <div className="flex items-end gap-0.5 h-3.5 pr-1" aria-hidden="true">
                      {[0.5, 0.9, 0.65, 1, 0.75].map((delay, idx) => (
                        <span
                          key={idx}
                          className="w-0.5 h-full bg-[#FAF8F2] rounded-full origin-bottom"
                          style={{
                            animation: `reelPulse ${0.45 + delay * 0.35}s ease-in-out infinite`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Playback Timeline Bar */}
                <div className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full bg-[#B96535] transition-[width] duration-100"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Project Description & Craft Metadata:
            - Paused: beneath/beside in right page
            - Expanded: neat ~28% side column (desktop) or compact below (mobile) */}
        <div
          className={`flex flex-col justify-between text-xs min-h-0 overflow-y-auto ${
            isExpanded
              ? "w-full md:w-[28%] md:border-l border-t md:border-t-0 border-[#171613]/12 pt-2 md:pt-0 md:pl-4 gap-2"
              : "flex-1 gap-1.5"
          }`}
        >
          <div className="space-y-1.5">
            {isExpanded && (
              <div className="hidden md:block pb-1 border-b border-[#171613]/10">
                <div className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#B96535]">
                  {chapter.title}
                </div>
                <div
                  className="text-base font-semibold text-[#171613] leading-snug mt-0.5"
                  style={{ fontFamily: "var(--font-serif-editorial)" }}
                >
                  {showcase.projectTitle}
                </div>
              </div>
            )}

            <p className="text-[11px] text-[#171613]/82 leading-snug">
              {showcase.description}
            </p>

            <div className="border-t border-[#171613]/10 pt-1">
              <div className="text-[8.5px] font-mono uppercase tracking-[0.16em] text-[#171613]/55">
                Approach
              </div>
              <p className="text-[10.5px] text-[#171613]/75 leading-snug mt-0.5">
                {showcase.approach}
              </p>
            </div>
          </div>

          <div className="space-y-1 border-t border-[#171613]/10 pt-1.5 text-[10px] leading-tight">
            <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[#171613]/70">
              <span className="font-mono uppercase text-[#171613]/50">Role:</span>
              <span className="font-medium text-[#171613]">{showcase.role}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1 text-[#171613]/75">
              <span className="font-mono uppercase text-[#171613]/50">Tools:</span>
              <span>{showcase.tools.join(" · ")}</span>
            </div>
            <div className="text-[#B96535] font-medium leading-snug">
              {showcase.techniques.join(" · ")}
            </div>
            {isExpanded && (
              <div className="pt-1 text-[9.5px] font-mono text-[#171613]/50">
                Pause or finish video to restore page view
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ShowcaseLightboxModalProps {
  chapter: SkillChapterData | null;
  onClose: () => void;
}

export function ShowcaseLightboxModal({ chapter, onClose }: ShowcaseLightboxModalProps) {
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [playing, setPlaying] = useState(true);
  const [modalVideoError, setModalVideoError] = useState(false);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setModalVideoError(false);
    setPlaying(true);
    setViewportMode("desktop");
  }, [chapter?.id]);

  if (!chapter) return null;
  const { showcase } = chapter;
  const hasModalVideo = Boolean(showcase.mediaVideo) && !modalVideoError;

  const handleToggleModalPlay = () => {
    if (!hasModalVideo) {
      setPlaying((prev) => !prev);
      return;
    }
    const vid = modalVideoRef.current;
    if (!vid) return;
    if (vid.paused || vid.ended) {
      if (vid.ended) vid.currentTime = 0;
      void vid.play().catch(() => {
        setModalVideoError(true);
        setPlaying(true);
      });
    } else {
      vid.pause();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={showcase.projectTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171613]/82 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full rounded-2xl bg-[#FAF8F2] text-[#171613] border border-[#171613]/15 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close showcase modal"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#171613] text-[#FAF8F2] flex items-center justify-center hover:bg-[#B96535] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Visual Pane */}
        <div className="md:col-span-7 bg-[#171613] relative flex items-center justify-center p-5 min-h-[280px] sm:min-h-[380px]">
          <div
            className={`relative overflow-hidden rounded-lg border border-white/10 transition-all duration-300 ${
              showcase.mediaType === "web" && viewportMode === "mobile"
                ? "w-56 aspect-[9/16]"
                : showcase.aspect === "9:16"
                ? "w-60 aspect-[9/16]"
                : showcase.aspect === "3:4"
                ? "w-64 aspect-[3/4]"
                : "w-full aspect-[16/10]"
            }`}
          >
            {hasModalVideo ? (
              <video
                ref={modalVideoRef}
                src={showcase.mediaVideo}
                poster={showcase.mediaImage}
                autoPlay
                muted
                playsInline
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                onError={() => setModalVideoError(true)}
                className="w-full h-full object-contain bg-[#131210]"
              />
            ) : (
              <img
                src={showcase.mediaImage}
                alt={showcase.projectTitle}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${
                  playing ? "scale-[1.06]" : "scale-100"
                }`}
              />
            )}
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between text-xs text-[#FAF8F2]">
              <button
                type="button"
                onClick={handleToggleModalPlay}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F2] text-[#171613] font-medium cursor-pointer"
              >
                {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{playing ? "Pause Reel" : "Play Reel"}</span>
              </button>

              {showcase.mediaType === "web" && (
                <div className="flex items-center gap-1 bg-black/50 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setViewportMode("desktop")}
                    className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                      viewportMode === "desktop" ? "bg-[#B96535] text-white" : "text-white/70"
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode("mobile")}
                    className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                      viewportMode === "mobile" ? "bg-[#B96535] text-white" : "text-white/70"
                    }`}
                  >
                    Mobile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Details Pane */}
        <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#B96535]">
                Chapter {chapter.number} · {chapter.title}
              </div>
              <h3
                className="mt-1 text-2xl font-medium text-[#171613] leading-tight"
                style={{ fontFamily: "var(--font-serif-editorial)" }}
              >
                {showcase.projectTitle}
              </h3>
            </div>

            <p className="text-sm text-[#171613]/80 leading-relaxed">{showcase.description}</p>

            <div className="space-y-2 border-t border-[#171613]/10 pt-3 text-xs">
              {showcase.creativeChallenge && (
                <div>
                  <span className="font-mono uppercase text-[10px] tracking-wider text-[#171613]/50 block">
                    Creative Challenge
                  </span>
                  <p className="text-[#171613]/80 mt-0.5">{showcase.creativeChallenge}</p>
                </div>
              )}
              <div>
                <span className="font-mono uppercase text-[10px] tracking-wider text-[#171613]/50 block">
                  Creative Approach
                </span>
                <p className="text-[#171613]/80 mt-0.5">{showcase.approach}</p>
              </div>
              {showcase.execution && (
                <div>
                  <span className="font-mono uppercase text-[10px] tracking-wider text-[#171613]/50 block">
                    Execution
                  </span>
                  <p className="text-[#171613]/80 mt-0.5">{showcase.execution}</p>
                </div>
              )}
              {showcase.designGoals && (
                <div>
                  <span className="font-mono uppercase text-[10px] tracking-wider text-[#171613]/50 block">
                    Design Goals &amp; Architecture
                  </span>
                  <p className="text-[#171613]/80 mt-0.5">
                    {showcase.designGoals} · {showcase.layoutChoices}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-[#171613]/10 pt-3 space-y-1.5 text-xs">
            <div className="text-[#171613]/75">
              <strong className="font-semibold text-[#171613]">Role:</strong> {showcase.role}
            </div>
            {showcase.deliverables && showcase.deliverables.length > 0 && (
              <div className="text-[#171613]/75">
                <strong className="font-semibold text-[#171613]">Deliverables:</strong>{" "}
                {showcase.deliverables.join(" · ")}
              </div>
            )}
            <div className="text-[#171613]/75">
              <strong className="font-semibold text-[#171613]">Tools:</strong>{" "}
              {showcase.tools.join(" · ")}
            </div>
            <div className="text-[#B96535] font-medium">
              {showcase.techniques.join(" · ")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
