import { figureViewBox, figures } from "./figures.generated";
import AmbientMotion from "./AmbientMotion";
import RackScroll from "./RackScroll";

export default function TechnicalFigure({ kind }) {
  const [shadow, ...parts] = figures[kind];

  return (
    <AmbientMotion className="technical-figure" data-figure={kind} aria-hidden="true">
      <svg className="technical-figure-svg" viewBox={figureViewBox} focusable="false">
        <g className="technical-figure-floor" dangerouslySetInnerHTML={{ __html: shadow }} />
        <g className="technical-figure-object" dangerouslySetInnerHTML={{ __html: parts.join("") }} />
      </svg>
      {kind === "rack" && <RackScroll />}
    </AmbientMotion>
  );
}
