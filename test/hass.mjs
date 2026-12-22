// A mock Home Assistant with a Geberit AquaClean, a Mera Comfort or an Alba, as its integration exposes it.
import { ALBA, BRANDS, branded, entity, MERA } from "../scripts/screenshots/mock.mjs";

export { ALBA, BRANDS, MERA };
export const NOW = new Date(2026, 5, 20, 16, 12).getTime();

// `values`: "binary_sensor.user_sitting": "on"… over the model's own; `device`: the device and the end of its ids.
export const toilet = (model = MERA, values = {}, { device = "dev", end = "" } = {}) =>
  Object.entries({ ...model, ...values }).map(([key, v]) => entity(key, v, { device, end }));

// A toilet of another brand, by the platform of its integration.
export const brand = (platform, values = {}) => Object.entries({ ...BRANDS[platform], ...values }).map(([key, v]) => branded(platform, key, v));

export const makeHass = (list = toilet(), overrides = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en" },
    config: {},
    themes: { darkMode: false },
    states: Object.fromEntries(list.map((e) => [e.id, e.state])),
    entities: Object.fromEntries(list.map((e) => [e.id, e.entry])),
    calls: [],
    ...overrides,
  };
  hass.callService = async (domain, service, data) => hass.calls.push([domain, service, data]);
  return hass;
};
