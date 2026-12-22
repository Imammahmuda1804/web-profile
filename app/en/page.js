import Home, { homeMetadata } from "@/components/portfolio/Home";

export const dynamic = "force-dynamic";

export const generateMetadata = () => homeMetadata("en");

export default async function Page({searchParams}) {
  return <Home lang="en" initialFocus={(await searchParams).focus} view={(await searchParams).view} />;
}
