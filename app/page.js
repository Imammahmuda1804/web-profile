import Home, { homeMetadata } from "@/components/portfolio/Home";

export const dynamic = "force-dynamic";

export const generateMetadata = () => homeMetadata("id");

export default function Page() {
  return <Home lang="id" />;
}
