import ProjectPage, { projectMetadata } from "@/components/portfolio/projects/ProjectPage";

export const dynamic = "force-dynamic";

export const generateMetadata = ({ params }) => projectMetadata(params, "id");

export default function Page({ params, searchParams }) {
  return <ProjectPage params={params} searchParams={searchParams} lang="id" />;
}
