import HeroSection from "@/components/portfolio/hero/HeroSection";
import AboutSection from "@/components/AboutSection";
import AchievementsSection from "@/components/AchievementsSection";
import CertificateSection from "@/components/portfolio/credentials/CertificateSection";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import ProjectsSection from "@/components/portfolio/projects/ProjectsSection";
import WorkSpotlight from "@/components/portfolio/projects/WorkSpotlight";
import PracticeSection from "@/components/portfolio/projects/PracticeSection";
import TechnicalFigure from "@/components/portfolio/art/TechnicalFigure";
import TechStackSection from "@/components/TechStackSection";
import ConnectSection from "@/components/ConnectSection";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getLocalizedData, translations } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { metadataFor, siteUrl } from "@/lib/portfolioRoutes.mjs";
import { featuredProjects } from "@/lib/featuredProjects.mjs";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";

export async function homeMetadata(lang) {
  const { profile } = getLocalizedData(await getPublicPortfolio(), lang);
  return metadataFor({ lang, path: "/", title: { absolute: `${profile.name} — ${profile.headline}` },
    description: profile.valueProposition, image: "/opengraph-image.png" });
}

export default async function Home({ lang }) {
  const portfolioData = getLocalizedData(await getPublicPortfolio(), lang);
  const { profile, socialLinks } = portfolioData;
  const projects = withRanahPresentation(portfolioData.projects);
  const projectSlugs = projects.map(({ slug }) => slug);
  const featured = featuredProjects(projects, portfolioData.featuredProjectSlugs);
  const t = translations[lang];
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    jobTitle: profile.headline, url: siteUrl, image: new URL(profile.photo, siteUrl).href, email: `mailto:${profile.email}`,
    sameAs: socialLinks.map((account) => account.href).filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Navbar lang={lang} name={profile.name} path="/" t={t} />
      <main id="main-content" className="min-h-screen">
        <HeroSection profile={profile} lang={lang} t={t.hero} />
        {featured.length > 0 && <WorkSpotlight projects={featured} lang={lang} />}
        <PracticeSection lang={lang} projectSlugs={projectSlugs} ranahSlug={projects.find(({ isRanah }) => isRanah)?.slug}
          figure={<TechnicalFigure kind="bench" />} />
        <ProjectsSection projects={projects} lang={lang} t={t.projects} modal={t.modal} spotlight={featured.length > 0} />
        <CertificateSection certificates={portfolioData.certifications} lang={lang} />
        <AboutSection portfolioData={portfolioData} t={t} lang={lang} />
        <ExperienceTimeline portfolioData={portfolioData} t={t} />
        <AchievementsSection portfolioData={portfolioData} t={t} />
        <TechStackSection portfolioData={portfolioData} t={t} />
        <ConnectSection portfolioData={portfolioData} t={t} lang={lang} />
      </main>
      <Footer profile={profile} t={t.footer} />
    </>
  );
}
