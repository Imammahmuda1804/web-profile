import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { FaFigma } from "react-icons/fa6";

export default function ProjectActions({ project, t }) {
  const links = [
    [project.websiteUrl, t.visitWeb, FiArrowUpRight],
    [project.figmaUrl, t.viewFigma, FaFigma],
    [project.githubUrl, t.viewGithub, FiGithub],
  ];
  return links.filter(([href]) => href).map(([href, label, Icon]) => (
    <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="portfolio-button">
      <Icon aria-hidden="true" />{label}
    </a>
  ));
}
