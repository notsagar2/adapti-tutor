'use client';

import React from 'react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingAudienceBridge } from '@/components/landing/LandingAudienceBridge';
import { LandingHowItWorks } from '@/components/landing/LandingHowItWorks';
import { LandingSkillTree } from '@/components/landing/LandingSkillTree';
import { LandingCodingArena } from '@/components/landing/LandingCodingArena';
import { LandingMission } from '@/components/landing/LandingMission';
import { LandingCTA } from '@/components/landing/LandingCTA';
import { LandingFooter } from '@/components/landing/LandingFooter';

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-surface selection:bg-primary/20">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingAudienceBridge />
        <LandingHowItWorks />
        <LandingSkillTree />
        <LandingCodingArena />
        <LandingMission />
        <LandingCTA />
      </main>
      <LandingFooter />
    </div>
  );
}
