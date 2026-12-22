import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { FaFigma } from "react-icons/fa6";

export default function ProjectActions({ project, t, compact = false }) {
  const links = [
    [project.links?.demo, t.visitWeb, FiArrowUpRight],
    [project.links?.figma, t.viewFigma, FaFigma],
    [project.links?.repo, project.links?.backend ? t.viewFrontend : t.viewGithub, FiGithub],
    [project.links?.backend, t.viewBackend, FiGithub],
  ];
  return links.filter(([href]) => href).map(([href, label, Icon]) => (
    <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={compact ? "project-tool-link" : "portfolio-button"}>
      <Icon aria-hidden="true" />{label}
    </a>
  ));
}
