// ── Scene ────────────────────────────────────────────────────────────────────
// The illustrated header: a tiled bathroom and its wall-hung toilet, seen from the side. Lid down when nothing runs; up,
// the bowl shows in section with its jet, its warm air, its flush or its descaler. By night (the dark theme) the tiles
// are dark. The ground is at y = 84.
import { Ink } from "./ink.js";

const tlWall = (night, uid) => {
  const k = new Ink(`${uid}w`);
  k.rect(0, 0, 380, 84, k.lg(night ? ["#1c2b29", "#2c4440"] : ["#e8f4f1", "#cbe4dd"]));
  let joints = "M0 24H380M0 44H380M0 64H380";
  for (let r = 0; r < 5; r++) for (let x = r % 2 ? 0 : 22; x < 380; x += 44) joints += `M${x} ${r * 20 - 16}v20`;
  k.path(joints, "none", { s: "#fff", o: night ? 0.07 : 0.75 });
  return k.svg();
};

// The shelf with its plant and towels, the paper roll under it.
const tlShelf = (k, night) => {
  const line = night ? "#77857f" : "#c3cfcc";
  k.rect(246, 34, 38, 3.5, night ? "#8a6844" : "#b98a58", 1.2);
  k.path("M251 37.500v4M279 37.500v4", "none", { s: night ? "#5d452c" : "#8a6238", w: 1.6 });
  k.path("M255 27q-7 -4 -6 -10q6 2 6 10Zm0 0q7 -4 7 -11q-7 3 -7 11Z", night ? "#4d8a5d" : "#4f9d63");
  k.path("M255 27q-2 -8 0 -15q3 8 0 15Z", night ? "#33683f" : "#2f7d47");
  k.path("M250.500 26h9l-1.200 8h-6.600Z", night ? "#b3603f" : "#e07a52");
  const towels = night ? ["#b9c9c6", "#5f9c93", "#b9c9c6"] : ["#f7fbfa", "#8fc9c0", "#f7fbfa"];
  for (const [i, c] of towels.entries()) k.rect(264, 30.2 - i * 3.8, 17, 3.6, c, 1.7, { s: night ? "#3c524e" : "#a9bdb9", w: 0.5 });
  k.line("M248 49h15", night ? "#79858d" : "#8d9aa3", 2);
  k.rect(250, 46, 13, 11, night ? "#cfd8d6" : "#fff", 2.5, { s: line, w: 0.7 });
  k.path("M251 51v15l2 -1.200l2 1.200l2 -1.200l2 1.200V53Z", night ? "#c2ccca" : "#fdfefe", { s: line, w: 0.6 });
};

// The arm comes out with its position, the jet rises with its strength (0 to 4 both).
const tlArm = (k, night, x, line) => {
  k.line(`M321 60L${x} 63.500`, night ? "#dbe5e8" : "#f7fafb", 4);
  k.line(`M321 60L${x} 63.500`, line, 0.6);
  k.circle(x, 63, 1.3, "#1f7fb0");
};

const tlJet = (k, night, lady, { power, reach }, line) => {
  const x = (lady ? 300 : 306) - reach * 1.5;
  const up = (y) => Math.round((y + (2 - power) * 2.5) * 10) / 10;
  const water = night ? "#74d3ff" : "#2b9fd8";
  tlArm(k, night, x, line);
  for (const [i, [dx, y]] of [[-13, 41], [-9, 37], [-5, 40]].entries()) k.line(`M${x} 61.500Q${x + dx * 0.45} ${up(49)} ${x + dx} ${up(y)}`, water, 1.7 - i * 0.25, { da: "4 2", cls: "jet" });
  for (const [i, [dx, y]] of [[-16, 38], [-11, 34], [-3, 36], [-19, 43]].entries()) k.circle(x + dx, up(y), 1.3, night ? "#8fdcff" : "#2b9fd8", { cls: `drop p${i % 3}` });
};

const tlExtras = (k, state, look, night, line) => {
  const green = night ? "#a8d879" : "#6d9f3f";
  if (state === "shower" || state === "lady") tlJet(k, night, state === "lady", look, line);
  if (state === "cleaning") {
    k.group({ cls: "brush" }, () => tlArm(k, night, 294, line));
    for (const [i, [x, y]] of [[290, 57], [297, 55], [304, 57], [311, 56]].entries()) k.circle(x, y, 1.5, "#bfeaff", { s: "#2b9fd8", w: 0.6, cls: `bub p${i % 3}` });
  }
  if (state === "dryer") for (const [i, c] of ["#f28c28", "#f6a94b", "#ffc97a"].entries()) k.line(`M${309 - i * 2} ${58 - i * 5}q-5 -5 -10 -1t-10 -1t-9 -2`, c, 2 - i * 0.3, { cls: `air p${i}` });
  if (state === "flush") {
    k.group({ cls: "swirl" }, () => {
      k.line("M319 58q-5 6 -9 9M314 58q-4 5 -9 8.500M280.500 58q3 5 7 8", "#8fdcff", 2);
      k.line("M292 70q9 -5 17 0", "#fff", 1.2);
    });
  }
  if (state === "odour") {
    for (const [i, [x, y]] of [[284, 50], [291, 46], [299, 48], [306, 44], [288, 41], [300, 40]].entries()) k.circle(x, y, 1.6, green, { cls: `smell p${i % 3}` });
    k.line("M286 53q9 -8 24 -5l-4 -3m4 3l-5 2", green, 1.3);
  }
  if (state === "descaling") for (const [i, [x, y, r]] of [[290, 62, 2], [296, 60, 1.4], [302, 63, 2.3], [309, 60, 1.6], [299, 58, 1.2]].entries()) k.circle(x, y, r, "#e9e2ff", { s: "#8f76db", w: 0.7, cls: `bub p${i % 3}` });
};

const tlBottle = (k) => {
  k.path("M250 84V70q0 -3 3 -4v-4h6v4q3 1 3 4v14Z", "#7a5bd0", { s: "#503a94", w: 0.7 });
  k.rect(252.5, 59.5, 7, 3.5, "#f3b13f", 1);
  k.rect(251.5, 72, 9, 7, "#fff", 1);
  k.path("M256 73.300q2.500 3 0 4.600q-2.500 -1.600 0 -4.600Z", "#7a5bd0");
};

const TL_OPEN = ["busy", "shower", "lady", "dryer", "flush", "odour", "descaling", "cleaning"];
const TL_LED = { error: "#ff5a4a", dryer: "#f6a32a", descaling: "#f6a32a", shower: "#23a6e0", lady: "#23a6e0", flush: "#23a6e0", cleaning: "#23a6e0", none: "#8b9aa0", offline: "#8b9aa0" };

// `look`: { light: the colour of the night light when it is on, glow: its brightness (0 to 4), power and reach of the jet,
// warm: the seat is heated, lid: up when the toilet tells it }.
export const tlScene = (state, look, night, uid) => {
  const k = new Ink(`${uid}s`);
  const { light } = look;
  const open = TL_OPEN.includes(state) || look.lid === true;
  const line = night ? "#40525a" : "#8fa3a9";
  const china = k.lg(night ? ["#dfe7e8", "#8fa0a6"] : ["#ffffff", "#ccd8dc"]);
  const flush = state === "flush";
  k.circle(296, 30, 70, k.glow(night ? "#8fd6cb" : "#ffffff", night ? 0.15 : 0.75));
  if (light) k.oval(300, 82, 62, 17, k.glow(light, 0.5 + look.glow * 0.12), { cls: "lamp" });
  if (state === "error") k.circle(300, 50, 56, k.glow("#ff5a4a", 0.5), { cls: "warn" });
  tlShelf(k, night);
  // The glass panel in the wall and its flush plate.
  k.rect(332, 12, 34, 72, k.lg(night ? ["#46585a", "#26343a"] : ["#fbfdfd", "#c9d8d8"], { h: true }), 2, { s: night ? "#152024" : "#a9bcbc", w: 0.7 });
  k.path("M336 16h9l-9 30Z", "#fff", { o: night ? 0.1 : 0.7 });
  const plate = flush ? "#2b9fd8" : night ? "#90a2a6" : "#8d9ea1";
  k.rect(341, 21, 18, 11, night ? "#1b282c" : "#eef3f3", 2.5, { s: plate, w: 0.9 });
  k.circle(347, 26.5, 2.9, plate);
  k.circle(354.3, 26.5, 1.9, plate);
  if (!light) k.oval(300, 83, 34, 3, "#0b2320", { o: 0.2 });
  if (open) k.path("M313 47L317.500 14q.6 -4 4 -3.500q3.200 .5 2.600 4.500L319.500 48Z", china, { s: line, w: 0.8 });
  k.path("M267 55H332V77H304C284 77 269 70 267 55Z", china, { s: line, w: 0.9 });
  k.line("M270.500 59q3 11 17 14.500", "#fff", 1.6, { o: night ? 0.6 : 0.95 });
  if (open) {
    k.path("M279 57H320C320 67 313 73 302 73C290 73 281 68 279 57Z", k.lg(night ? ["#33474e", "#1f333a"] : ["#bcd3d8", "#8db4bf"]), { s: line, w: 0.6 });
    k.path("M284.500 66H317Q313 73 302 73Q290 73 284.500 66Z", flush ? "#38aee6" : night ? "#2f86ab" : "#6cc3e8");
    k.line("M288 68q4 -1.500 8 0t8 0t7 0", "#fff", 0.9, { o: 0.75 });
    tlExtras(k, state, look, night, line);
  }
  // The seat, the unit behind it and its light.
  k.rect(264.5, 52.2, 54, 4.3, china, 2.1, { s: line, w: 0.8 });
  if (look.warm) k.line("M270 54.500h36", "#f28c28", 1, { o: 0.75 });
  k.path("M310 56.500V48q0 -4 4 -4h18v12.500Z", china, { s: line, w: 0.8 });
  const led = TL_LED[state] || "#36b37e";
  k.circle(326, 50, 1.9, led);
  k.circle(326, 50, 4.5, led, { o: 0.25 });
  k.line("M314 47.500h7", line, 0.8);
  if (!open) {
    k.path("M265 51.800q0 -5 9 -6.500L312 42q3 0 3 3v6.800Z", china, { s: line, w: 0.8 });
    k.line("M272 48.500l34 -3.500", "#fff", 1.3, { o: 0.9 });
  }
  if (light) k.line("M285 77.800h40", light, 1.8);
  if (state === "descaling") tlBottle(k);
  return { back: tlWall(night, uid), scene: k.svg() };
};
