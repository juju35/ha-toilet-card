// The mock data of the screenshots, animations and tests: a Geberit AquaClean Mera Comfort and an Alba. The clock is
// fixed, so that a capture only changes when the card does. Then the other brands, by the platform of their integration.
const NOW = new Date(2026, 5, 20, 16, 12).getTime();

// "<domain>.<name>": its state, or [state, attributes].
const level = (v, max = 4) => [String(v), { min: 0, max, step: 1 }];
export const MERA = {
  "sensor.model": "AquaClean Mera Comfort",
  "binary_sensor.ble_connected": "on",
  "binary_sensor.user_sitting": "off",
  "binary_sensor.anal_shower_running": "off",
  "binary_sensor.lady_shower_running": "off",
  "binary_sensor.dryer_running": "off",
  "binary_sensor.firmware_update_available": "off",
  "button.toggle_anal_shower": "unavailable",
  "button.toggle_lady_shower": "unavailable",
  "button.toggle_dryer": "unavailable",
  "button.stop": "unknown",
  "button.trigger_flush_manually": "unknown",
  "button.toggle_lid": "unknown",
  "button.toggle_odour_extraction": "unknown",
  "button.orientation_light_off": "unknown",
  "button.orientation_light_on": "unknown",
  "button.orientation_light_when_approached": "unknown",
  "button.prepare_descaling": "unknown",
  "button.confirm_descaling": "unknown",
  "button.cancel_descaling": "unknown",
  "button.postpone_descaling": "unknown",
  "button.start_cleaning_device": "unknown",
  "button.execute_next_cleaning_step": "unknown",
  "button.reset_filter_counter": "unknown",
  "number.anal_shower_pressure": level(3),
  "number.anal_shower_position": level(2),
  "number.water_temperature": level(4, 5),
  "number.oscillator_state": level(1, 1),
  "number.lady_shower_pressure": level(2),
  "number.lady_shower_position": level(3),
  "number.wc_seat_heat": level(2, 5),
  "number.dryer_temperature": level(3, 5),
  "number.dryer_spray_intensity": level(2),
  "number.wc_lid_open_automatically": level(1, 1),
  "number.wc_lid_close_automatically": level(1, 1),
  "number.wc_lid_sensor_sensitivity": level(2),
  "number.orientation_light_activation": level(2, 2),
  "number.orientation_light_brightness": level(3),
  "number.orientation_light_color": level(1, 6),
  "sensor.descaling_state": "0",
  "sensor.descaling_duration": "0",
  "sensor.days_until_next_descale": "18",
  "sensor.days_until_shower_restricted": "32",
  "sensor.last_descale": "28.01.2026",
  "sensor.days_until_filter_change": "212",
  "sensor.last_filter_reset": "2026-01-18T10:00:00+00:00",
};
const OK = Object.fromEntries(["power_supply_error", "water_heater_error", "level_control_error", "user_detection_error", "water_pump_error", "spray_arm_drive_error", "maintenance_request", "descaling_error"].map((n) => [`binary_sensor.${n}`, "off"]));
export const ALBA = {
  "sensor.model": "AquaClean Alba",
  "binary_sensor.ble_connected": "on",
  "binary_sensor.user_sitting": "off",
  "binary_sensor.anal_shower_running": "off",
  ...OK,
  "button.toggle_anal_shower": "unavailable",
  "button.start_spray_arm_cleaning": "unknown",
  "button.stop_spray_arm_cleaning": "unknown",
  "number.active_spray_intensity": level(3),
  "number.active_spray_position": level(2),
  "number.active_water_temperature": level(4, 5),
  "number.spray_arm_oscillation": level(0, 1),
  "sensor.active_spray_intensity": "3",
  "sensor.descaling_status": "Idle",
  "sensor.descaling_progress": "0",
  "sensor.days_until_next_descaling": "96",
  "sensor.last_descaling": "2026-04-02",
  "sensor.spray_arm_cleaning_status": "Ready",
  "sensor.spray_arm_cleaning_progress": "0",
  "sensor.anal_shower_progress": "0",
  "sensor.total_aquaclean_uses": "1284",
  "sensor.total_anal_shower_uses": "903",
  "sensor.total_descaling_cycles": "4",
};

const list = (state, options, more = {}) => [state, { options, ...more }];
const ONE_FIVE = ["1", "2", "3", "4", "5"];
const guess = { assumed_state: true };
const press = (...names) => Object.fromEntries(names.map((n) => [`button.${n}`, "unknown"]));
export const BRANDS = {
  viclean: {
    "binary_sensor.running": ["off", { program: null }],
    ...press("start_gent", "start_lady", "stop", "nozzle_wiggle"),
    "number.pump": level(3, 5),
    "number.nozzle": level(2, 5),
    "number.temperature": level(3, 5),
    "switch.oscillate": ["on", guess],
    "switch.rotate": ["off", guess],
    "switch.pulsate": ["off", guess],
    "switch.service": ["off", guess],
  },
  axent_toilet: {
    "binary_sensor.seat_occupancy": "off",
    "binary_sensor.ble_connection": "on",
    ...press("stop", "flush_small", "flush_large", "wash_rear", "wash_front", "dry", "nozzle_clean"),
    "select.lid_position": list("closed", ["closed", "half_open", "full_open"]),
    "select.nightlight_mode": list("smart", ["off", "on", "smart"]),
    "select.auto_lid_mode": list("half_open", ["off", "half_open", "full_open"]),
    "select.water_volume": list("4", ONE_FIVE),
    "select.nozzle_position": list("3", ONE_FIVE),
    "select.water_temperature": list("3", ONE_FIVE),
    "select.seat_temperature": list("2", ONE_FIVE),
    "switch.auto_close_lid": "on",
    "switch.auto_flush": "on",
    "switch.auto_deodorize": "on",
    "switch.smart_power_save": "off",
  },
  smart_toilet_ble: {
    ...press("butt_wash", "women_wash", "blow_dry", "stop", "flush", "small_flush", "cover", "self_clean", "night_light"),
    "light.ambient": ["on", { rgb_color: [160, 60, 255], brightness: 230 }],
    "number.pressure": level(1, 2),
    "number.position": level(2, 4),
    "number.water_temp": ["unknown", { min: 0, max: 2, step: 1, ...guess }],
    "number.seat_temp": level(1, 2),
    "number.wind_temp": level(1, 2),
    "number.wind_speed": level(2, 4),
    "switch.auto_flush": "on",
    "switch.auto_deodorizer": "on",
    "switch.auto_night_light": "off",
    "switch.energy_saving": "off",
  },
  toto_washlet: {
    ...press("rear", "front", "dryer", "stop", "full_flush", "light_flush", "lid_open_close", "power_deodorizer", "wand_clean"),
    "select.pressure_level": list("unknown", ONE_FIVE, guess),
    "select.nozzle_position": list("3", ONE_FIVE, guess),
    "select.water_temperature": list("off", ["off", ...ONE_FIVE], guess),
    "select.seat_temperature": list("2", ["off", ...ONE_FIVE], guess),
    "select.dryer_air_temperature": list("2", ONE_FIVE, guess),
    "switch.bowl_light": ["off", guess],
    "switch.auto_lid_open": ["on", guess],
    "switch.auto_flush": ["on", guess],
  },
  toto_washlet_ir: press("rear_cleansing", "front_cleansing", "warm_air_drying", "stop", "full_flush", "light_flush", "wand_clean"),
  alpha_bidet_infrared: {
    ...press("rear", "front", "dry", "stop"),
    "select.water_temperature": list("low", ["off", "low", "medium", "high"], guess),
    "select.seat_temperature": list("off", ["off", "low", "medium", "high"], guess),
  },
  jomoo_sq9650_ble: {
    "binary_sensor.着座": "off",
    "binary_sensor.冲水": "off",
    "binary_sensor.故障": "off",
    "binary_sensor.盖板": "off",
    ...press("bt03-小冲", "bt04-大冲", "bt05-翻盖开", "bt06-翻盖关"),
    "switch.sw01-自动冲刷": "on",
    "switch.sw04-夜灯": "off",
    "switch.sw05-智能夜灯": "on",
    "select.座温": list("中温", ["常温", "中温", "高温"]),
  },
  smart_bidet: {
    "sensor.工作状态": "待机",
    "binary_sensor.正在冲水": "off",
    ...press("臀洗", "妇洗", "烘干", "停止烘干", "全部停止", "冲水", "翻盖", "合盖", "夜灯切换", "喷口清洗"),
    "number.水压": ["60", { min: 0, max: 100, step: 20 }],
    "number.喷管位置": ["50", { min: 0, max: 100, step: 25 }],
    "number.风速": ["25", { min: 0, max: 100, step: 25 }],
    "select.水温": list("34 ℃", ["关闭", "32 ℃", "34 ℃", "36 ℃", "38 ℃", "40 ℃"]),
    "select.座温": list("关闭", ["关闭", "32 ℃", "34 ℃", "36 ℃", "38 ℃", "40 ℃"]),
    "select.风温": list("40 ℃", ["关闭", "40 ℃", "45 ℃", "50 ℃", "55 ℃", "60 ℃"]),
    "switch.往复清洗": "on",
    "switch.强弱按摩": "off",
    "switch.自动翻盖": "on",
    "switch.自动冲水": "on",
    "switch.节能": "off",
  },
};
// An entity of another brand: known by its translation key, or by its name alone when that one is Chinese.
export const branded = (platform, key, v, device = "dev") => {
  const [domain, name] = key.split(".");
  const [state, attributes] = Array.isArray(v) ? v : [v, {}];
  const chinese = /\p{Script=Han}/u.test(name);
  const id = `${domain}.wc_${chinese ? [...name].map((c) => c.codePointAt(0).toString(36)).join("") : name}`;
  return {
    id,
    state: { entity_id: id, state, attributes: { friendly_name: `WC ${chinese ? name : words(name)}`, ...attributes } },
    entry: { entity_id: id, platform, device_id: device, ...(chinese ? {} : { translation_key: name }) },
  };
};

const words = (s) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const entity = (key, v, { device = "dev", end = "" } = {}) => {
  const [domain, name] = key.split(".");
  const [state, attributes] = Array.isArray(v) ? v : [v, {}];
  const id = `${domain}.geberit_aquaclean_${name}${end}`;
  return { id, state: { entity_id: id, state, attributes: { friendly_name: `Geberit AquaClean ${words(name)}`, ...attributes } }, entry: { entity_id: id, platform: "geberit_aquaclean", device_id: device } };
};

const SEATED = { "binary_sensor.user_sitting": "on", "button.toggle_anal_shower": "unknown", "button.toggle_lady_shower": "unknown", "button.toggle_dryer": "unknown" };
const SEEN = { show_presence: true };
// scene → [the model, its states, the config]
const SCENES = {
  ready: [MERA, {}],
  shower: [MERA, { ...SEATED, "binary_sensor.anal_shower_running": "on" }, SEEN],
  lady: [MERA, { ...SEATED, "binary_sensor.lady_shower_running": "on" }, SEEN],
  dryer: [MERA, { ...SEATED, "binary_sensor.dryer_running": "on" }, SEEN],
  light: [MERA, { "number.orientation_light_activation": level(1, 2) }, { night_light: "open", settings: "folded" }],
  descaling: [MERA, { "sensor.descaling_state": "3", "sensor.descaling_duration": "24" }],
  alba: [ALBA, {}, SEEN],
  cleaning: [ALBA, { "sensor.spray_arm_cleaning_status": "Cleaning", "sensor.spray_arm_cleaning_progress": "45" }],
  viclean: ["viclean", {}, { more: "open" }],
  axent: ["axent_toilet", {}, { more: "open", settings: "folded" }],
  lamp: ["smart_toilet_ble", {}],
  error: [ALBA, { "binary_sensor.water_pump_error": "on" }],
};

export const setup = (s) => {
  const [model, values, config] = SCENES[s.scene];
  const brand = typeof model === "string";
  const list = Object.entries({ ...(brand ? BRANDS[model] : model), ...values }).map(([k, v]) => (brand ? branded(model, k, v) : entity(k, v)));
  return {
    hass: { language: "en", locale: { language: "en" }, config: {}, states: Object.fromEntries(list.map((e) => [e.id, e.state])), entities: Object.fromEntries(list.map((e) => [e.id, e.entry])) },
    config: { ...config, ...s.config },
    open: s.open,
  };
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
})();`;
