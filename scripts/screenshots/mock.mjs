// The mock data of the screenshots, animations and tests: a Geberit AquaClean Mera Comfort and an Alba. The clock is
// fixed, so that a capture only changes when the card does.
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
  error: [ALBA, { "binary_sensor.water_pump_error": "on" }],
};

export const setup = (s) => {
  const [model, values, config] = SCENES[s.scene];
  const list = Object.entries({ ...model, ...values }).map(([k, v]) => entity(k, v));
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
