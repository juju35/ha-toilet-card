// ── Time zone ────────────────────────────────────────────────────────────────
// Home Assistant shows dates in the server's time zone unless the profile asks for the browser's.
export const rcZone = (hass) => (hass?.locale?.time_zone === "local" ? undefined : hass?.config?.time_zone) || undefined;
