"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Instagram, Mail } from "lucide-react";
import { HeroSection } from "@/src/components/portfolio/HeroSection";
import { AgencyShowcase } from "@/src/components/showcase/AgencyShowcase";
import { AgencyShowcaseHeader } from "@/src/components/showcase/AgencyShowcaseHeader";
import { AdminPortal } from "@/src/components/admin/AdminPortal";
import { OurProcess } from "@/src/components/agency/OurProcess";
import { FaqSection } from "@/src/components/agency/FaqSection";
import { ClosingTilesSphere } from "@/src/components/ui/closing-tiles-sphere";
import { BookingPage } from "@/src/components/booking/BookingPage";
import { AGENCY_CONFIG } from "@/src/data/agencyConfig";
import type { BookingFlowType } from "@/src/data/bookingConfig";
import { useStudioContent } from "@/src/lib/studioStore";

gsap.registerPlugin(ScrollTrigger);

interface RouteState {
  path: "/" | "/book" | "/admin" | "/login";
  bookType: BookingFlowType;
  serviceId?: string;
}

function parseBrowserRoute(): RouteState {
  if (typeof window === "undefined") {
    return { path: "/", bookType: "service" };
  }
  const pathname = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const rawType = params.get("type");
  const bookType: BookingFlowType = rawType === "meeting" ? "meeting" : "service";
  const serviceId = params.get("service") || undefined;
  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return { path: "/login", bookType, serviceId };
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return { path: "/admin", bookType, serviceId };
  }
  if (pathname === "/book" || pathname.startsWith("/book/")) {
    return { path: "/book", bookType, serviceId };
  }
  return { path: "/", bookType, serviceId };
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const studioContent = useStudioContent();
  const [heroFade, setHeroFade] = useState(0);
  const [headerState, setHeaderState] = useState({ visible: false, darkMode: false });
  const [route, setRoute] = useState<RouteState>(() => parseBrowserRoute());

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseBrowserRoute());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Initialize Lenis smooth scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    if (route.path !== "/") {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const onTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [route.path]);

  useEffect(() => {
    if (route.path !== "/") {
      setHeroFade(0);
      setHeaderState({ visible: false, darkMode: false });
      return;
    }

    let rafId = 0;
    const updateFade = () => {
      rafId = 0;
      const vh = window.innerHeight || 900;
      const fade = Math.min(1, Math.max(0, (window.scrollY - vh * 0.15) / (vh * 0.65)));
      setHeroFade(fade);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFade);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateFade();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [route.path]);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const navigateToBook = useCallback(
    (type: BookingFlowType = "service", serviceId?: string) => {
      const query = new URLSearchParams({ type });
      if (type === "service" && serviceId) {
        query.set("service", serviceId);
      }
      const url = `/book?${query.toString()}`;
      if (window.location.pathname + window.location.search !== url) {
        window.history.pushState({}, "", url);
      }
      setRoute({ path: "/book", bookType: type, serviceId });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const navigateToAdmin = useCallback(() => {
    if (window.location.pathname !== "/admin") {
      window.history.pushState({}, "", "/admin");
    }
    setRoute((prev) => ({ ...prev, path: "/admin" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigateToPortfolio = useCallback(() => {
    if (window.location.pathname !== "/" || window.location.search) {
      window.history.pushState({}, "", "/");
    }
    setRoute((prev) => ({ ...prev, path: "/", serviceId: undefined }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSelectBookType = useCallback((type: BookingFlowType) => {
    const url = `/book?type=${type}`;
    if (window.location.pathname + window.location.search !== url) {
      window.history.replaceState({}, "", url);
    }
    setRoute({ path: "/book", bookType: type });
  }, []);

  const handleExplorePortfolio = () => {
    scrollToSection("agency-intro");
  };

  const handleJumpToContact = () => {
    scrollToSection("closing-cta");
  };

  const handleSelectChapter = (stageIndex: number) => {
    if (stageIndex <= 2) {
      scrollToSection("agency-intro");
    } else {
      scrollToSection("agency-projects");
    }
  };

  if (route.path === "/admin" || route.path === "/login") {
    return (
      <main className="min-h-screen w-full bg-[#F0F1FA] text-[#0E0F14]">
        <AdminPortal onBackToSite={navigateToPortfolio} />
      </main>
    );
  }

  if (route.path === "/book") {
    return (
      <main className="min-h-screen w-full bg-[#F0F1FA] text-[#0E0F14]">
        <BookingPage
          initialType={route.bookType}
          initialServiceId={route.serviceId}
          onSelectType={handleSelectBookType}
          onBackToPortfolio={navigateToPortfolio}
        />
      </main>
    );
  }

  const { closing, footer } = AGENCY_CONFIG;
  const brandName = studioContent.brand.name || AGENCY_CONFIG.name;
  const contactEmail = studioContent.brand.contactEmail;
  const instagramHandle = studioContent.brand.instagramHandle;
  const instagramUrl = studioContent.brand.instagramUrl;

  return (
    <main className="min-h-screen w-full bg-[#F0F1FA] text-[#0E0F14]">
      <AgencyShowcaseHeader
        visible={headerState.visible}
        darkMode={headerState.darkMode}
        wordmark={studioContent.brand.wordmark}
        contactEmail={contactEmail}
        instagramHandle={instagramHandle}
        instagramUrl={instagramUrl}
        onNavigateBook={navigateToBook}
        onNavigateAdmin={navigateToAdmin}
        onScrollToSection={scrollToSection}
      />

      <HeroSection
        onExplorePortfolio={handleExplorePortfolio}
        onJumpToContact={handleJumpToContact}
        onSelectChapter={handleSelectChapter}
        onNavigateBook={navigateToBook}
        onScrollToSection={scrollToSection}
        scrollFade={heroFade}
      />

      <AgencyShowcase
        content={studioContent}
        onNavigateBook={navigateToBook}
        onScrollToSection={scrollToSection}
        onHeaderStateChange={setHeaderState}
      />

      <OurProcess />

      <FaqSection />

      <ClosingTilesSphere
        tiles={studioContent.sphereTiles}
        onBookService={() => navigateToBook("service")}
        onBookMeet={() => navigateToBook("meeting")}
        onInspectChapterStage={handleSelectChapter}
      />

      {/* Separate Dark Final CTA Section */}
      <section
        id="closing-cta"
        aria-labelledby="heading-closing-cta"
        className="relative w-full bg-[#000000] text-white py-24 sm:py-32 px-5 sm:px-10 border-t border-white/10 overflow-hidden"
      >
        {/* Subtle radial glow matching space section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 50% 50%, rgba(42,68,245,0.16) 0%, rgba(0,0,0,0) 70%)",
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
          <div className="text-[10.5px] font-mono uppercase tracking-[0.26em] text-[#42D4E8]">
            {brandName}
          </div>

          <h2
            id="heading-closing-cta"
            className="text-4xl sm:text-6xl font-bold tracking-[-0.04em] leading-[0.98] text-white"
            style={{ fontFamily: "var(--font-display-agency)", textWrap: "balance" }}
          >
            {closing.heading}
          </h2>

          <p className="text-sm sm:text-lg text-white/68 leading-relaxed max-w-xl mx-auto">
            {closing.description}
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => navigateToBook("service")}
              className="flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#2A44F5] text-white text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] hover:bg-[#42D4E8] hover:text-[#0E0F14] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{closing.primaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigateToBook("meeting")}
              className="flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full border border-white/25 bg-transparent text-white text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] hover:border-[#42D4E8] hover:text-[#42D4E8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{closing.secondaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Agency Footer — Approved Channels ONLY: Instagram & Email + subtle Admin link */}
      <footer className="bg-[#000000] text-white border-t border-white/10 py-10 px-5 sm:px-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono font-semibold tracking-[0.22em] uppercase text-white">
              {brandName}
            </div>
            <div className="text-[11px] text-white/50">{footer.copyright}</div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-white/82 hover:text-[#42D4E8] transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>{footer.links.instagram}</span>
              <span className="font-mono text-[11px] text-white/50">
                {instagramHandle}
              </span>
            </a>

            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-2 text-white/82 hover:text-[#42D4E8] transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{footer.links.email}</span>
              <span className="font-mono text-[11px] text-white/50">
                {contactEmail}
              </span>
            </a>

            <button
              type="button"
              onClick={navigateToAdmin}
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 hover:text-[#42D4E8] transition-colors cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
