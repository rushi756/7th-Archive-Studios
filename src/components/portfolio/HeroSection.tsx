"use client";

import { OrbitCardsHero } from "@/src/components/ui/orbit-cards-hero";

interface HeroSectionProps {
  onExplorePortfolio: () => void;
  onJumpToContact: () => void;
  onSelectChapter: (stageIndex: number) => void;
  onNavigateBook?: (type: "service" | "meeting", serviceId?: string) => void;
  onScrollToSection?: (sectionId: string) => void;
  scrollFade?: number;
}

export function HeroSection({
  onExplorePortfolio,
  onJumpToContact,
  onSelectChapter,
  onNavigateBook,
  onScrollToSection,
  scrollFade = 0,
}: HeroSectionProps) {
  return (
    <OrbitCardsHero
      onExplorePortfolio={onExplorePortfolio}
      onJumpToContact={onJumpToContact}
      onSelectChapter={onSelectChapter}
      onNavigateBook={onNavigateBook}
      onScrollToSection={onScrollToSection}
      scrollFade={scrollFade}
    />
  );
}
