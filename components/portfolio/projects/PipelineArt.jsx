const project = ([x, y, z]) => [142 + x * .92 - y * .57, 102 + x * .19 + y * .44 - z];
const points = (vertices) => vertices.map((vertex) => project(vertex).join(",")).join(" ");

function Solid({ x, y, z = 0, w, d, h, tone = "body" }) {
  const left = project([x, y + d, z]);
  const top = z + h;
  return <g className={`pipe-solid pipe-solid-${tone}`}>
    <polygon className="pipe-side" points={points([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, top], [x, y + d, top]])} />
    <polygon className="pipe-end" points={points([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, top], [x + w, y, top]])} />
    <polygon className="pipe-top" points={points([[x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]])} />
    {tone === "body" && <circle className="pipe-indicator" cx={left[0] + w * .76} cy={left[1] + w * .155 - h * .52} r="3.2" />}
  </g>;
}

function Trace({ vertices, stage }) {
  const path = points(vertices);
  return <g data-pipe-stage={stage}>
    <polyline className="pipe-trace" points={path} />
    <polyline className="pipe-trace-lit" pathLength="1" points={path} />
  </g>;
}

export default function PipelineArt() {
  return <svg className="pipeline-art" viewBox="18 18 730 307" aria-hidden="true" focusable="false">
    <ellipse cx="369" cy="253" rx="295" ry="47" className="pipe-shadow" />
    <Solid x={0} y={0} w={647} d={199} h={14} tone="base" />
    <Trace stage="0" vertices={[[153, 97, 16], [179, 97, 16], [179, 57, 16], [221, 57, 16]]} />
    <Trace stage="1" vertices={[[153, 97, 16], [179, 97, 16], [179, 139, 16], [221, 139, 16]]} />
    <Trace stage="1" vertices={[[328, 57, 16], [377, 57, 16], [377, 98, 16], [429, 98, 16]]} />
    <Trace stage="2" vertices={[[328, 139, 16], [377, 139, 16], [377, 98, 16], [429, 98, 16]]} />
    <Trace stage="2" vertices={[[496, 98, 16], [523, 98, 16], [523, 141, 16], [573, 141, 16]]} />
    <g data-pipe-stage="0">
      <Solid x={35} y={36} z={14} w={118} d={107} h={15} />
      {[0, 1, 2].map((n) => <Solid key={n} x={46} y={45} z={29 + n * 9} w={87} d={80} h={6} tone="sheet" />)}
      {[0, 1, 2, 3].map((n) => <polyline key={n} className="pipe-engraving" points={points([[58, 59 + n * 11, 54], [113 - n * 3, 59 + n * 11, 54]])} />)}
    </g>
    <g data-pipe-stage="1">
      {[25, 108].map((y) => <g key={y}>
        <Solid x={220} y={y} z={14} w={109} d={62} h={24} />
        <Solid x={233} y={y + 12} z={38} w={82} d={35} h={5} tone="sheet" />
        {[0, 1, 2, 3].map((n) => <polyline key={n} className="pipe-engraving" points={points([[247 + n * 15, y + 22, 44], [247 + n * 15, y + 37, 44]])} />)}
      </g>)}
    </g>
    <g data-pipe-stage="2">
      <Solid x={429} y={52} z={14} w={99} d={76} h={11} />
      <Solid x={466} y={44} z={25} w={21} d={29} h={24} tone="stand" />
      <Solid x={424} y={40} z={49} w={110} d={11} h={67} tone="screen" />
      <polygon className="pipe-glass" points={points([[432, 52, 56], [525, 52, 56], [525, 52, 108], [432, 52, 108]])} />
      {[18, 29, 23, 36].map((height, n) => <polyline key={n} className="pipe-graph" points={points([[445 + n * 19, 53, 64], [445 + n * 19, 53, 64 + height]])} />)}
      <Solid x={566} y={98} z={14} w={45} d={78} h={14} tone="screen" />
      <polygon className="pipe-glass" points={points([[571, 105, 29], [606, 105, 29], [606, 165, 29], [571, 165, 29]])} />
      <polyline className="pipe-graph" points={points([[577, 116, 30], [600, 116, 30]])} />
      <polyline className="pipe-engraving" points={points([[577, 131, 30], [599, 131, 30]])} />
    </g>
  </svg>;
}
