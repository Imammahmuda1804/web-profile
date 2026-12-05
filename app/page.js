"use client";

import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import AchievementsSection from "@/components/AchievementsSection";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import ProjectsSection from "@/components/ProjectsSection";
import TechStackSection from "@/components/TechStackSection";
import ConnectSection from "@/components/ConnectSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main id="main-content" className="bg-background text-foreground transition-colors min-h-screen">
        <HeroSection />
        <AboutSection />
        <AchievementsSection />
        <ExperienceTimeline />
        <ProjectsSection />
        <TechStackSection />
        <ConnectSection />
      </main>
      <Footer />
    </>
  );
}
