import Home, { homeMetadata } from "@/components/portfolio/Home";

export const dynamic = "force-dynamic";

export const generateMetadata = () => homeMetadata("en");

export default async function Page({searchParams}) {
  const {focus,view,layer}=await searchParams;
  return <Home lang="en" initialFocus={focus} view={view} layer={layer} />;
}
