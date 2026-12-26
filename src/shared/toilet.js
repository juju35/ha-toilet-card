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
  auto_odour: ["number", "odour_extraction"],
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
// The other integrations, by platform: role → "<domain>.<key>", the key being the entity's translation key, or the end of
// its name for those that only have Chinese names. A role may be a number, a list or a switch: see tlLevel.
const TL_WASHLET = { b_shower: "button.rear", b_lady: "button.front", b_stop: "button.stop", temperature: "select.water_temperature", seat: "select.seat_temperature" };
const TL_OTHERS = {
  viclean: {
    running: "binary_sensor.running",
    b_shower: "button.start_gent",
    b_lady: "button.start_lady",
    b_stop: "button.stop",
    pressure: "number.pump",
    position: "number.nozzle",
    temperature: "number.temperature",
    oscillation: "switch.oscillate",
    rotation: "switch.rotate",
    pulsation: "switch.pulsate",
    nozzle_out: "switch.service",
  },
  axent_toilet: {
    seated: "binary_sensor.seat_occupancy",
    b_shower: "button.wash_rear",
    b_lady: "button.wash_front",
    b_dryer: "button.dry",
    b_stop: "button.stop",
    b_flush: "button.flush_large",
    b_flush_small: "button.flush_small",
    b_clean: "button.nozzle_clean",
    lid: "select.lid_position",
    light: "select.nightlight_mode",
    pressure: "select.water_volume",
    position: "select.nozzle_position",
    temperature: "select.water_temperature",
    seat: "select.seat_temperature",
    lid_open: "select.auto_lid_mode",
    lid_close: "switch.auto_close_lid",
    auto_flush: "switch.auto_flush",
    auto_odour: "switch.auto_deodorize",
    eco: "switch.smart_power_save",
  },
  smart_toilet_ble: {
    b_shower: "button.butt_wash",
    b_lady: "button.women_wash",
    b_dryer: "button.blow_dry",
    b_stop: "button.stop",
    b_flush: "button.flush",
    b_flush_small: "button.small_flush",
    b_lid: "button.cover",
    b_clean: "button.self_clean",
    b_light: "button.night_light",
    ambient: "light.ambient",
    pressure: "number.pressure",
    position: "number.position",
    temperature: "number.water_temp",
    seat: "number.seat_temp",
    dryer_temperature: "number.wind_temp",
    dryer_fan: "number.wind_speed",
    auto_flush: "switch.auto_flush",
    auto_odour: "switch.auto_deodorizer",
    auto_light: "switch.auto_night_light",
    eco: "switch.energy_saving",
  },
  toto_washlet: {
    ...TL_WASHLET,
    b_dryer: "button.dryer",
    b_flush: "button.full_flush",
    b_flush_small: "button.light_flush",
    b_lid: "button.lid_open_close",
    b_odour: "button.power_deodorizer",
    b_clean: "button.wand_clean",
    light: "switch.bowl_light",
    pressure: "select.pressure_level",
    position: "select.nozzle_position",
    dryer_temperature: "select.dryer_air_temperature",
    lid_open: "switch.auto_lid_open",
    auto_flush: "switch.auto_flush",
  },
  toto_washlet_ir: {
    b_shower: "button.rear_cleansing",
    b_lady: "button.front_cleansing",
    b_dryer: "button.warm_air_drying",
    b_stop: "button.stop",
    b_flush: "button.full_flush",
    b_flush_small: "button.light_flush",
    b_clean: "button.wand_clean",
  },
  alpha_bidet_infrared: { ...TL_WASHLET, b_dryer: "button.dry" },
  jomoo_sq9650_ble: {
    seated: "binary_sensor.着座",
    flushing: "binary_sensor.冲水",
    e_fault: "binary_sensor.故障",
    lid_state: "binary_sensor.盖板",
    b_flush: "button.bt04-大冲",
    b_flush_small: "button.bt03-小冲",
    b_lid_open: "button.bt05-翻盖开",
    b_lid_close: "button.bt06-翻盖关",
    light: "switch.sw04-夜灯",
    auto_light: "switch.sw05-智能夜灯",
    auto_flush: "switch.sw01-自动冲刷",
    seat: "select.座温",
  },
  smart_bidet: {
    action: "sensor.工作状态",
    flushing: "binary_sensor.正在冲水",
    b_shower: "button.臀洗",
    b_lady: "button.妇洗",
    b_dryer: "button.烘干",
    b_stop: "button.全部停止",
    b_flush: "button.冲水",
    b_lid_open: "button.翻盖",
    b_lid_close: "button.合盖",
    b_light: "button.夜灯切换",
    b_clean: "button.喷口清洗",
    pressure: "number.水压",
    position: "number.喷管位置",
    temperature: "select.水温",
    seat: "select.座温",
    dryer_temperature: "select.风温",
    dryer_fan: "number.风速",
    oscillation: "switch.往复清洗",
    pulsation: "switch.强弱按摩",
    lid_open: "switch.自动翻盖",
    auto_flush: "switch.自动冲水",
    eco: "switch.节能",
  },
};
export const TL_PLATFORMS = [TL_PLATFORM, ...Object.keys(TL_OTHERS)];
// What the "action" sensor says is running.
const TL_ACTIONS = { 臀洗: "shower", 儿童洗: "shower", 妇洗: "lady", 烘干: "dryer", 喷口清洗: "cleaning" };
export const TL_ERRORS = [...Object.keys(TL_ROLES).filter((r) => r.startsWith("e_")), "e_fault"];
// The settings of the shower, then the others.
export const TL_MAIN = ["pressure", "position", "temperature"];
export const TL_MORE = ["oscillation", "lady_pressure", "lady_position", "seat", "dryer_temperature", "dryer_fan", "rotation", "pulsation", "lid_open", "lid_close", "lid_sensor", "auto_flush", "auto_odour", "auto_light", "eco", "nozzle_out"];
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

const tlOther = (entry, st, id) => {
  const domain = id.split(".")[0];
  const name = String(st.attributes?.friendly_name ?? "");
  const is = (spec) => {
    const dot = spec.indexOf(".");
    const key = spec.slice(dot + 1);
    return spec.slice(0, dot) === domain && (entry.translation_key === key || name === key || name.endsWith(` ${key}`));
  };
  return Object.entries(TL_OTHERS[entry.platform] || {}).find(([, spec]) => is(spec))?.[0];
};

// The entities of the toilets, picked once per registry: a home has thousands of entities, and is updated several times
// a second.
const tlPicked = new WeakMap();
const tlEntries = (entities) => {
  if (!entities) return [];
  if (!tlPicked.has(entities)) tlPicked.set(entities, Object.entries(entities).filter(([, e]) => (e.platform === TL_PLATFORM || TL_OTHERS[e.platform]) && !e.hidden));
  return tlPicked.get(entities);
};

// The entities of the toilet, by role: the `device` of the config, else the first toilet found. `entities` (YAML) wins.
export const tlDiscover = (hass, config) => {
  const devices = new Map();
  for (const [id, e] of tlEntries(hass.entities)) {
    const st = hass.states[id];
    if (!st) continue;
    const role = e.platform === TL_PLATFORM ? tlRole(id, st.attributes?.friendly_name) : tlOther(e, st, id);
    if (!role) continue;
    if (!devices.has(e.device_id)) devices.set(e.device_id, { platform: e.platform, ids: {} });
    devices.get(e.device_id).ids[role] ??= id;
  }
  // The Bluetooth relay of a toilet is a device of its own, with nothing to press.
  const toilets = [...devices.entries()].filter(([, d]) => d.ids.seated || d.ids.b_shower || d.ids.b_flush).sort(([a], [b]) => (a < b ? -1 : 1));
  const found = config.device ? devices.get(config.device) : toilets[0]?.[1];
  const own = Object.fromEntries(Object.entries(config.entities || {}).filter(([, id]) => typeof id === "string" && id.includes(".")));
  return { platform: found?.platform, ids: { ...found?.ids, ...own } };
};

// ── Levels ───────────────────────────────────────────────────────────────────
// A setting as steps, whatever its entity: { v, min, max }, v null when it is not known. A number counts its own steps, a
// list of figures ("off", "1", "2"…) keeps them, another list counts its options, a switch is 0 or 1.
const tlOptions = (st) => (Array.isArray(st.attributes?.options) ? st.attributes.options : []);
const tlFigure = (o) => (o === "off" ? 0 : /^\d+$/.test(o) ? Number(o) : Number.NaN);
// Figures that follow each other: "off", "30", "60" are words, there is nothing at 31.
const tlFigures = (options) => options.length > 0 && options.every((o, i) => tlFigure(o) === tlFigure(options[0]) + i);
const tlNumber = (st) => {
  const { min = 0, max = 4, step = 1 } = st.attributes || {};
  // A scale that starts at 1 keeps its figures.
  return { min: Number(min), step: Number(step) || 1, base: Number(min) > 0 ? 1 : 0, max: Number(max) };
};

export const tlLevel = (st, gone) => {
  if (!st) return { v: null, min: 0, max: 0 };
  const domain = st.entity_id.split(".")[0];
  const none = gone(st);
  if (domain === "switch") return { v: none ? null : st.state === "on" ? 1 : 0, min: 0, max: 1 };
  if (domain === "select") {
    const options = tlOptions(st);
    const at = options.indexOf(st.state);
    if (!tlFigures(options)) return { v: at < 0 ? null : at, min: 0, max: Math.max(0, options.length - 1), options };
    return { v: at < 0 ? null : tlFigure(st.state), min: tlFigure(options[0]), max: tlFigure(options.at(-1)) };
  }
  const n = tlNumber(st);
  const v = none || !Number.isFinite(Number(st.state)) ? null : Math.round((Number(st.state) - n.min) / n.step) + n.base;
  return { v, min: n.base, max: Math.round((n.max - n.min) / n.step) + n.base };
};

// The action that sets a level: [domain, service, data].
export const tlSetting = (st, v) => {
  const entity_id = st.entity_id;
  const domain = entity_id.split(".")[0];
  if (domain === "switch") return [domain, v ? "turn_on" : "turn_off", { entity_id }];
  if (domain === "select") {
    const options = tlOptions(st);
    return [domain, "select_option", { entity_id, option: tlFigures(options) ? options[v - tlFigure(options[0])] : options[v] }];
  }
  const n = tlNumber(st);
  return [domain, "set_value", { entity_id, value: n.min + (v - n.base) * n.step }];
};

// "28.07.2026" or an ISO date; null for "Never" or anything else.
export const tlDate = (text) => {
  const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(text ?? ""));
  if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12);
  const t = /^\d{4}-\d\d-\d\d/.test(String(text ?? "")) ? Date.parse(text) : Number.NaN;
  return Number.isFinite(t) ? t : null;
};

// A care counter: the days left, the day it was last done, and the share of the period left when both are known, in
// whole percents as drawn: it follows the clock, and its decimals would redraw the card at every update.
const tlCare = (days, last, now) => {
  if (days == null) return null;
  const since = last == null ? null : Math.max(0, (now - last) / TL_DAY);
  const pct = since == null || days + since <= 0 ? null : Math.round(Math.min(100, Math.max(0, (days / (days + since)) * 100)));
  return { days, last, pct, tone: days <= 7 ? "red" : days <= 30 ? "amber" : "green" };
};

// The step of a descaling: 0 idle, 1 preparing, 2 waiting for the descaler, 3 running. A number, or Alba's words.
const TL_STEPS = { preparing: 1, "waiting for descaler": 2, running: 3 };
const tlStep = (state) => (/^\d+(\.0)?$/.test(state ?? "") ? [0, 1, 2, 3][Number(state)] ?? 0 : (TL_STEPS[String(state ?? "").toLowerCase()] ?? 0));

// What the card shows. `just`: what was pressed in the card a moment ago (no sensor tells the flush or the extraction).
export const tlModel = ({ hass, config, just = {}, now, gone }) => {
  const { ids, platform } = tlDiscover(hass, config);
  const st = (role) => hass.states[ids[role]];
  const on = (role) => st(role)?.state === "on";
  const num = (role) => (gone(st(role)) || !Number.isFinite(Number(st(role).state)) ? null : Number(st(role).state));
  const shown = config.show_presence === true;
  const step = tlStep(gone(st("descale_state")) ? null : st("descale_state").state);
  const action = TL_ACTIONS[st("action")?.state];
  const cleaning = action === "cleaning" || ["arm extending", "cleaning", "arm retracting"].includes(String(st("clean_state")?.state ?? "").toLowerCase());
  const errors = TL_ERRORS.filter(on);
  const seated = on("seated");
  // Without `show_presence`, nothing tells that someone is there: neither the seat nor what only works once seated.
  // A toilet that tells nothing back (infrared) shows what was just pressed.
  const program = on("running") ? (st("running").attributes?.program === "lady" ? "lady" : "shower") : null;
  const wash = ["shower", "lady", "dryer"];
  const doing = shown ? wash.find(on) || program || wash.find((w) => w === action) || wash.find((w) => just[w]) || null : null;
  const level = (role) => tlLevel(st(role), gone);
  const lamp = st("ambient");
  const lidLevel = ids.lid ? level("lid").v : null;
  const known = Object.keys(ids).length > 0;
  let state = shown ? (seated ? "busy" : "free") : "ready";
  if (!known) state = "none";
  else if (st("seated")?.state === "unavailable" || Object.values(ids).every((id) => (hass.states[id]?.state ?? "unavailable") === "unavailable")) state = "offline";
  else if (errors.length) state = "error";
  else if (step) state = "descaling";
  else if (cleaning) state = "cleaning";
  else if (just.flush || just.flush_small || (shown && on("flushing"))) state = "flush";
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
    light: level("light").v,
    // The lamp of a toilet that has one of its own, in its colour.
    lamp: lamp?.state === "on" ? { color: lamp.attributes?.rgb_color ? `rgb(${lamp.attributes.rgb_color.map(Number).join(",")})` : null, glow: ((lamp.attributes?.brightness ?? 200) / 255) * 4 } : null,
    // Whether the lid is up, when the toilet tells.
    lid: lidLevel != null ? lidLevel > 0 : ids.lid_state && !gone(st("lid_state")) ? on("lid_state") : null,
    // These only start once someone is seated.
    needsSeat: platform === TL_PLATFORM || platform === "axent_toilet",
    tells: (role) => !!(ids[role] || ids.running || ids.action),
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
    level,
    // Never read back from the toilet: a setting without a value yet can still be set.
    // TOTO Washlet does not say it of its own.
    assumed: (role) => st(role)?.attributes?.assumed_state === true || (platform === "toto_washlet" && st(role)?.state === "unknown"),
    entity: st,
    usable: (role) => !!st(role) && st(role).state !== "unavailable",
  };
};
