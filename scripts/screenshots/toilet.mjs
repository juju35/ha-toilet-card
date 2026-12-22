// Renders the toilet cards with mock toilets, and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/toilet.mjs
// Renders toilet-ready, toilet-shower, toilet-light, toilet-descaling, toilet-alba, toilet-viclean, toilet-axent,
// toilet-lamp, toilet-error, toilet-narrow, toilet-mini-ready, toilet-mini-shower and toilet-mini-zoom, each with its -dark twin (the GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false, so a capture only changes when the card does.
const still = (file, s = {}) => pair(file, { scene: file, ...s, config: { animations: false, ...s.config } });
const shots = [...["ready", "shower", "light", "descaling", "alba", "viclean", "axent", "lamp", "error"].flatMap((f) => still(f)), ...still("narrow", { scene: "ready", width: 300 })];
await shoot({ prefix: "toilet", tag: "toilet-card", shots, setup, ws: pageScript() });
await shoot({ prefix: "toilet-mini", tag: "toilet-mini-card", shots: [...still("ready"), ...still("shower"), ...still("zoom", { scene: "ready", open: ".zoom" })], setup, ws: pageScript() });
