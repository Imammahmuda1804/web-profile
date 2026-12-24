import Summary from "./Summary";
import ViewChoice from "./professional/ViewChoice";
import Professional from "./professional/Professional";
import Studio from "./studio/Studio";
import { getLocalizedData } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { studioSettings } from "@/lib/studioTour.mjs";
import { homeSeo } from "@/lib/publication.mjs";
import { metadataFor, siteUrl, portfolioView } from "@/lib/portfolioRoutes.mjs";

export async function homeMetadata(lang) {
  const {profile,studio}=getLocalizedData(await getPublicPortfolio(),lang);
  const {title,description,image}=homeSeo(profile,studio?.seo,lang);
  return metadataFor({ lang, path:"/",title:{absolute:title},description,image });
}

export default async function Home({ lang, initialProject, initialFocus, view, layer }) {
  const data=await getPublicPortfolio();
  const {profile,socialLinks}=getLocalizedData(data,lang);
  const focus=Array.isArray(initialFocus)?initialFocus[0]:initialFocus;
  const mode=portfolioView(view,initialProject,focus,layer);
  const summary=<Summary {...{data,lang,focus,initialProject}}/>;
  if(mode==="summary")return summary;
  const contact=Object.values(studioSettings(data.studio).stops).some(stop=>stop.visible && stop.source==="connect");
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    description: profile.headline, url: siteUrl, image: new URL(profile.photo, siteUrl).href, email: contact ? `mailto:${profile.email}` : undefined,
    sameAs: contact ? socialLinks.map((account) => account.href).filter(Boolean) : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      {mode==="choose"?<ViewChoice {...{lang,profile,socialLinks,contact}}/>:
        mode==="professional"?<Professional {...{data,lang,focus,initialProject}}/>:
        <Studio lang={lang} data={data} initialProject={initialProject} initialFocus={focus} fallback={summary} />}
    </>
  );
}
