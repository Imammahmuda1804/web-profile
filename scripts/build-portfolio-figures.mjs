import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Run with the path to Anatomy’s kit/iso-kit.mjs. The site uses only the generated paths.
const kitFile = process.argv[2];
if (!kitFile) throw new Error("Pass the path to Anatomy’s kit/iso-kit.mjs.");
const kit = await import(pathToFileURL(resolve(kitFile)).href);

const width = 520;
const height = 280;
const plan = (x, y, w, d, r = 0) => ({ x, y, w, d, r });
const point = (value) => Math.round(value * 10) / 10;

function drawing(bounds, azimuth) {
  const camera = kit.fitProjection(bounds, width, height, { pad: 21, azimuth, elevation: 31 });
  const nodes = [];
  const onScreen = (worldPoints) => worldPoints.map((position) => kit.iso(position, camera).map(point).join(",")).join(" ");
  const slab = (base, bottom, depth, material, bevel = 0.6) => {
    nodes.push(kit.solidSvg(kit.slabOf(base, bottom, depth, camera, 4, bevel), {
      className: material,
      tone: "lo",
    }));
  };
  const polygon = (vertices, material) => nodes.push('<polygon class="' + material + '" points="' + onScreen(vertices) + '"/>');
  const front = (x, y, z, w, h, material) => {
    polygon([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], material);
  };
  const top = (x, y, z, w, depth, material) => {
    polygon([[x, y, z], [x + w, y, z], [x + w, y + depth, z], [x, y + depth, z]], material);
  };
  const side = (x, y, z, depth, h, material) => {
    polygon([[x, y, z], [x, y + depth, z], [x, y + depth, z + h], [x, y, z + h]], material);
  };
  const screw = (x, y, z) => {
    const head = [[x - 1.2, y, z], [x, y, z - 1.2], [x + 1.2, y, z], [x, y, z + 1.2]];
    polygon(head, "figure-fastener");
  };
  const shadow = (base) => nodes.push('<path class="figure-shadow" d="' + kit.haloOf(kit.insetPlan(base, -8), 0, 2, camera) + '"/>');
  const trace = (vertices, material) => nodes.push('<polyline class="' + material + '" pathLength="100" points="' + onScreen(vertices) + '"/>');
  return { nodes, slab, front, side, top, screw, shadow, trace };
}

function serverRack() {
  // Plinth, four feet, cabinet, lid, three module bezels, six handles,
  // twelve fasteners, twenty-one cooling slots and nine status indicators.
  const footprint = plan(-108, -50, 216, 100, 7);
  const rack = drawing(kit.boxCorners(footprint, 0, 105), 43);
  rack.shadow(footprint);
  for (const x of [-94, 80]) {
    for (const y of [-38, 23]) rack.slab(plan(x, y, 14, 15, 2), 0, 6, "figure-dark");
  }
  rack.slab(footprint, 6, 7, "figure-metal");
  rack.slab(plan(-102, -46, 204, 92, 4), 13, 86, "figure-dark");
  rack.side(102.1, -39, 25, 76, 62, "figure-panel");
  rack.side(102.2, -35, 29, 68, 54, "figure-inset");
  for (let slot = 0; slot < 8; slot++) rack.side(102.3, -29 + slot * 7, 38, 2.6, 37, "figure-panel");
  for (const y of [-36, 34]) {
    for (const z of [27, 83]) rack.side(102.3, y, z, 1.7, 1.7, "figure-fastener");
  }
  rack.front(-94, 46.1, 19, 188, 73, "figure-inset");
  for (const [index, z] of [22, 46, 70].entries()) {
    rack.slab(plan(-96, 46, 192, 6, 1.5), z, 20, "figure-metal", 0.35);
    rack.front(-85, 52.1, z + 3.5, 171, 13, "figure-panel");
    for (const x of [-91, 91]) {
      rack.screw(x, 52.1, z + 4);
      rack.screw(x, 52.1, z + 15.5);
    }
    for (const x of [-77, 57]) {
      rack.front(x, 52.2, z + 6, 21, 8, "figure-inset");
      rack.front(x + 2, 52.4, z + 11.5, 17, 2, "figure-fastener");
    }
    for (let slot = 0; slot < 7; slot++) rack.front(-48 + slot * 12, 52.2, z + 7, 8, 5, "figure-inset");
    for (let light = 0; light < 3; light++) {
      const active = light === index ? "figure-light figure-light-" + index : "figure-light-muted";
      rack.front(37 + light * 5, 52.3, z + 10, 2.3, 2.3, active);
    }
  }
  rack.slab(plan(-106, -48, 212, 101, 4), 99, 5, "figure-metal");
  for (const x of [-97, 95]) {
    for (const y of [-39, 43]) rack.top(x, y, 104, 2.2, 2.2, "figure-inset");
  }
  for (const x of [-89, 78]) {
    for (let slot = 0; slot < 7; slot++) rack.top(x, -31 + slot * 8, 104, 11, 2, "figure-panel");
  }
  return rack.nodes;
}

function testBench() {
  // Plinth and feet, instrument shell and bezel, screen, sixteen case vents,
  // eight buttons, two PCB rails, carrier, chip, chip pins, connectors and pads.
  const footprint = plan(-114, -57, 228, 114, 8);
  const bench = drawing(kit.boxCorners(footprint, 0, 104), 54);
  bench.shadow(footprint);
  for (const x of [-97, 83]) {
    for (const y of [-43, 30]) bench.slab(plan(x, y, 14, 14, 2), 0, 6, "figure-dark");
  }
  bench.slab(footprint, 6, 8, "figure-metal");
  bench.slab(plan(-104, -48, 208, 52, 5), 14, 77, "figure-metal");
  bench.side(104.1, -37, 31, 29, 44, "figure-panel");
  for (let slot = 0; slot < 6; slot++) bench.side(104.2, -34 + slot * 4, 39, 1.3, 28, "figure-inset");
  bench.front(-98, 4.1, 20, 196, 64, "figure-panel");
  bench.front(-86, 4.2, 29, 127, 47, "figure-inset");
  bench.front(-81, 4.3, 34, 117, 37, "figure-screen");
  for (let x = -71; x < 30; x += 14) bench.front(x, 4.4, 36, 0.45, 33, "figure-grid");
  for (let z = 41; z < 69; z += 7) bench.front(-79, 4.4, z, 112, 0.45, "figure-grid");
  const signal = [[-76, 45], [-63, 45], [-63, 56], [-44, 56], [-44, 45], [-29, 45], [-29, 62], [-10, 62], [-10, 45], [7, 45], [7, 53], [25, 53], [25, 45], [31, 45]];
  bench.trace(signal.map(([x, z]) => [x, 4.5, z]), "figure-signal");
  bench.trace(signal.map(([x, z]) => [x, 4.6, z]), "figure-signal-pulse");
  for (const x of [-76, 31]) bench.front(x - .6, 4.7, 44.4, 1.2, 1.2, "figure-fastener");
  for (const x of [52, 68]) {
    for (const z of [40, 53, 66]) bench.front(x, 4.4, z, 10, 7, "figure-fastener");
  }
  bench.front(85, 4.4, 42, 7, 20, "figure-inset");
  bench.front(54, 4.4, 28, 24, 4, "figure-inset");
  bench.front(85, 4.4, 70, 4, 4, "figure-light");
  for (const x of [-94, 94]) for (const z of [25, 79]) bench.screw(x, 4.5, z);
  for (const x of [48, 73]) {
    for (let index = 0; index < 8; index++) bench.top(x, -37 + index * 4, 91, 19, 1.7, "figure-panel");
  }
  for (const x of [-74, -21]) bench.slab(plan(x, -27, 9, 12, 2), 91, 8, "figure-dark");
  bench.slab(plan(-75, -28, 64, 14, 2), 99, 4, "figure-metal");
  bench.slab(plan(-70, 11, 140, 39, 3), 14, 3, "figure-dark");
  bench.slab(plan(-58, 15, 116, 31, 2), 17, 3, "figure-board");
  for (const x of [-67, 60]) bench.slab(plan(x, 14, 7, 33, 1), 17, 8, "figure-metal");
  for (const x of [-48, -34, 27, 41]) bench.slab(plan(x, 19, 8, 7, 1), 20, 3, "figure-metal");
  for (let index = 0; index < 9; index++) {
    const x = -20 + index * 4.5;
    bench.top(x, 23, 20, 1.8, 5, "figure-fastener");
    bench.top(x, 35, 20, 1.8, 5, "figure-fastener");
    bench.top(-47 + index * 11, 42, 20, 4, 2, "figure-fastener");
  }
  bench.slab(plan(-22, 27, 43, 9, 1), 20, 3.5, "figure-dark");
  return bench.nodes;
}

const figures = { rack: serverRack(), bench: testBench() };
const source = "// Generated by scripts/build-portfolio-figures.mjs.\n"
  + "export const figureViewBox = '0 0 " + width + " " + height + "';\n"
  + "export const figures = " + JSON.stringify(figures, null, 2) + ";\n";
await writeFile(new URL("../components/portfolio/art/figures.generated.js", import.meta.url), source);
