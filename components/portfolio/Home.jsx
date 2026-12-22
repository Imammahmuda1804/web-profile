import Summary from "./Summary";
import Studio from "./studio/Studio";
import { getLocalizedData } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { homeSeo } from "@/lib/publication.mjs";
import { metadataFor, siteUrl } from "@/lib/portfolioRoutes.mjs";

export async function homeMetadata(lang) {
  const {profile,studio}=getLocalizedData(await getPublicPortfolio(),lang);
  const {title,description,image}=homeSeo(profile,studio?.seo,lang);
  return metadataFor({ lang, path:"/",title:{absolute:title},description,image });
}

export default async function Home({ lang, initialProject, initialFocus, view }) {
  const data=await getPublicPortfolio();
  const {profile,socialLinks}=getLocalizedData(data,lang);
  const focus=Array.isArray(initialFocus)?initialFocus[0]:initialFocus;
  const summary=<Summary {...{data,lang,focus,initialProject}}/>;
  if(view==="summary")return summary;
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    description: profile.headline, url: siteUrl, image: new URL(profile.photo, siteUrl).href, email: `mailto:${profile.email}`,
    sameAs: socialLinks.map((account) => account.href).filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Studio lang={lang} data={data} initialProject={initialProject} initialFocus={focus} fallback={summary} />
    </>
  );
}
