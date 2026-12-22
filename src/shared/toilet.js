// ── Toilet ───────────────────────────────────────────────────────────────────
// Reads a shower toilet from Home Assistant: which entity plays which role, what it is doing, and the care it needs.
// Pure functions, shared by the full and the mini card, and read by the tests.
const TL_PLATFORM = "geberit_aquaclean";
const TL_DAY = 24 * 60 * 60 * 1000;

// Role → its domain and the names the integration gives it (entity ids and names stay in English in every language).
const TL_ROLES = {
  seated: ["binary_sensor", "user_sitting"],
  shower: ["binary_sensor", "anal_shower_running"],
  lady: ["binary_sensor", "lady_shower_running"],
  dryer: ["binary_sensor", "dryer_running"],
  update: ["binary_sensor", "firmware_update_available"],
  e_power: ["binary_sensor", "power_supply_error"],
  e_heater: ["binary_sensor", "water_heater_error"],
  e_level: ["binary_sensor", "level_control_error"],
  e_user: ["binary_sensor", "user_detection_error"],
  e_pump: ["binary_sensor", "water_pump_error"],
  e_arm: ["binary_sensor", "spray_arm_drive_error"],
  e_service: ["binary_sensor", "maintenance_request"],
  e_descaling: ["binary_sensor", "descaling_error"],
  b_shower: ["button", "toggle_anal_shower"],
  b_lady: ["button", "toggle_lady_shower"],
  b_dryer: ["button", "toggle_dryer"],
  b_stop: ["button", "stop"],
  b_flush: ["button", "trigger_flush_manually"],
  b_lid: ["button", "toggle_lid"],
  b_odour: ["button", "toggle_odour_extraction"],
  b_light: ["button", "toggle_orientation_light"],
  b_light_off: ["button", "orientation_light_off"],
  b_light_on: ["button", "orientation_light_on"],
  b_light_auto: ["button", "orientation_light_when_approached"],
  b_descale: ["button", "prepare_descaling"],
  b_confirm: ["button", "confirm_descaling"],
  b_cancel: ["button", "cancel_descaling"],
  b_later: ["button", "postpone_descaling"],
  b_clean: ["button", "start_cleaning_device", "start_spray_arm_cleaning"],
  b_next: ["button", "execute_next_cleaning_step"],
  b_clean_stop: ["button", "stop_spray_arm_cleaning"],
  b_filter: ["button", "reset_filter_counter"],
  pressure: ["number", "anal_shower_pressure", "active_spray_intensity"],
  position: ["number", "anal_shower_position", "active_spray_position"],
  temperature: ["number", "water_temperature"],
  oscillation: ["number", "oscillator_state", "spray_arm_oscillation"],
  lady_pressure: ["number", "lady_shower_pressure"],
  lady_position: ["number", "lady_shower_position"],
  seat: ["number", "wc_seat_heat"],
  dryer_temperature: ["number", "dryer_temperature"],
  dryer_fan: ["number", "dryer_spray_intensity"],
  light: ["number", "orientation_light_activation"],
  lid_open: ["number", "wc_lid_open_automatically"],
  lid_close: ["number", "wc_lid_close_automatically"],
  lid_sensor: ["number", "wc_lid_sensor_sensitivity"],
  brightness: ["number", "orientation_light_brightness"],
  color: ["number", "orientation_light_color"],
  link: ["binary_sensor", "ble_connected"],
  clean_state: ["sensor", "spray_arm_cleaning_status"],
  clean_pct: ["sensor", "spray_arm_cleaning_progress"],
  shower_pct: ["sensor", "anal_shower_progress"],
  model: ["sensor", "model"],
  descale_days: ["sensor", "days_until_next_descale", "days_until_next_descaling"],
  descale_last: ["sensor", "last_descale", "last_descaling"],
  descale_state: ["sensor", "descaling_state", "descaling_status"],
  descale_min: ["sensor", "descaling_duration"],
  descale_pct: ["sensor", "descaling_progress"],
  restricted: ["sensor", "days_until_shower_restricted", "descaling_lock_remaining_days"],
  filter_days: ["sensor", "days_until_filter_change"],
  filter_last: ["sensor", "last_filter_reset"],
  uses: ["sensor", "total_aquaclean_uses"],
  showers: ["sensor", "total_anal_shower_uses"],
  descalings: ["sensor", "total_descaling_cycles"],
};
export const TL_ERRORS = Object.keys(TL_ROLES).filter((r) => r.startsWith("e_"));
// The settings of the shower, then the others.
export const TL_MAIN = ["pressure", "position", "temperature"];
export const TL_MORE = ["oscillation", "lady_pressure", "lady_position", "seat", "dryer_temperature", "dryer_fan", "lid_open", "lid_close", "lid_sensor"];
// The colours of the night light, in the order of its setting.
export const TL_COLORS = ["#117aff", "#96f3f3", "#eb4994", "#ffad3f", "#ffee7c", "#fff1d8", "#e4efff"];

const tlSlug = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const tlEnds = (slug, names) => names.some((n) => slug === n || slug.endsWith(`_${n}`));

// The role of an entity, from its id (a second toilet's end with _2), else from its name (a renamed id).
export const tlRole = (id, name) => {
  const [domain, object] = id.split(".");
  for (const slug of [object.replace(/_\d+$/, ""), tlSlug(name)])
    for (const [role, [d, ...names]] of Object.entries(TL_ROLES)) if (d === domain && tlEnds(slug, names)) return role;
  return null;
};

// The entities of the toilet, by role: the `device` of the config, else the first toilet found. `entities` (YAML) wins.
export const tlDiscover = (hass, config) => {
  const devices = new Map();
  for (const [id, e] of Object.entries(hass.entities || {})) {
    if (e.platform !== TL_PLATFORM || e.hidden || !hass.states[id]) continue;
    const role = tlRole(id, hass.states[id].attributes?.friendly_name);
    if (!role) continue;
    if (!devices.has(e.device_id)) devices.set(e.device_id, {});
    devices.get(e.device_id)[role] ??= id;
  }
  // The Bluetooth relay is a device of its own, without a seat.
  const found = config.device ? devices.get(config.device) : [...devices.entries()].filter(([, r]) => r.seated).sort(([a], [b]) => (a < b ? -1 : 1))[0]?.[1];
  const own = Object.fromEntries(Object.entries(config.entities || {}).filter(([role, id]) => TL_ROLES[role] && typeof id === "string"));
  return { ...found, ...own };
};

// "28.07.2026" or an ISO date; null for "Never" or anything else.
export const tlDate = (text) => {
  const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(text ?? ""));
  if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12);
  const t = /^\d{4}-\d\d-\d\d/.test(String(text ?? "")) ? Date.parse(text) : Number.NaN;
  return Number.isFinite(t) ? t : null;
};

// A care counter: the days left, the day it was last done, and the share of the period left when both are known.
const tlCare = (days, last, now) => {
  if (days == null) return null;
  const since = last == null ? null : Math.max(0, (now - last) / TL_DAY);
  const pct = since == null || days + since <= 0 ? null : Math.min(100, Math.max(0, (days / (days + since)) * 100));
  return { days, last, pct, tone: days <= 7 ? "red" : days <= 30 ? "amber" : "green" };
};

// The step of a descaling: 0 idle, 1 preparing, 2 waiting for the descaler, 3 running. A number, or Alba's words.
const TL_STEPS = { preparing: 1, "waiting for descaler": 2, running: 3 };
const tlStep = (state) => (/^\d+(\.0)?$/.test(state ?? "") ? [0, 1, 2, 3][Number(state)] ?? 0 : (TL_STEPS[String(state ?? "").toLowerCase()] ?? 0));

// What the card shows. `just`: what was pressed in the card a moment ago (no sensor tells the flush or the extraction).
export const tlModel = ({ hass, config, just = {}, now, gone }) => {
  const ids = tlDiscover(hass, config);
  const st = (role) => hass.states[ids[role]];
  const on = (role) => st(role)?.state === "on";
  const num = (role) => (gone(st(role)) || !Number.isFinite(Number(st(role).state)) ? null : Number(st(role).state));
  const shown = config.show_presence === true;
  const step = tlStep(gone(st("descale_state")) ? null : st("descale_state").state);
  const cleaning = ["arm extending", "cleaning", "arm retracting"].includes(String(st("clean_state")?.state ?? "").toLowerCase());
  const errors = TL_ERRORS.filter(on);
  const seated = on("seated");
  // Without `show_presence`, nothing tells that someone is there: neither the seat nor what only works once seated.
  const doing = shown ? (on("shower") ? "shower" : on("lady") ? "lady" : on("dryer") ? "dryer" : null) : null;
  const known = Object.keys(ids).length > 0;
  let state = shown ? (seated ? "busy" : "free") : "ready";
  if (!known) state = "none";
  else if (ids.seated && gone(st("seated"))) state = "offline";
  else if (errors.length) state = "error";
  else if (step) state = "descaling";
  else if (cleaning) state = "cleaning";
  else if (just.flush) state = "flush";
  else if (doing) state = doing;
  else if (just.odour) state = "odour";
  return {
    ids,
    state,
    shown,
    errors,
    seated: shown && seated,
    doing,
    icon: "mdi:toilet",
    model: gone(st("model")) ? "" : st("model").state,
    // 0 off, 1 on, 2 when someone comes near; null when the toilet does not tell.
    light: num("light"),
    step,
    // The reason the integration gives when the toilet does not answer, in English.
    hint: state === "offline" ? st("link")?.attributes?.error_hint || "" : "",
    cleaned: num("clean_pct"),
    showered: doing === "shower" ? num("shower_pct") : null,
    left: num("descale_min"),
    progress: num("descale_pct"),
    descale: tlCare(num("descale_days"), tlDate(st("descale_last")?.state), now),
    restricted: num("restricted"),
    filter: tlCare(num("filter_days"), tlDate(st("filter_last")?.state), now),
    update: on("update"),
    usage: shown ? ["uses", "showers", "descalings"].map((k) => [k, num(k)]).filter(([, v]) => v != null) : [],
    value: num,
    max: (role) => Number(st(role)?.attributes?.max ?? 4),
    min: (role) => Number(st(role)?.attributes?.min ?? 0),
    usable: (role) => !!st(role) && st(role).state !== "unavailable",
  };
};
