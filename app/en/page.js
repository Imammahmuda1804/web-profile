import Home, { homeMetadata } from "@/components/portfolio/Home";

export const dynamic = "force-dynamic";

export const generateMetadata = () => homeMetadata("en");

export default function Page() {
  return <Home lang="en" />;
}
