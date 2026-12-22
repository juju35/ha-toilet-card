/**
 * toilet-card / toilet-mini-card: a smart shower toilet, illustrated: Geberit AquaClean and other brands. Its commands first, the
 * settings of the shower, then its care: descaling and filter. Whether someone is there is only shown when asked for.
 * https://github.com/juju35/ha-toilet-card
 */

// How long the flush and the extraction show after a press: no sensor tells them.
const TL_SHOW = 6000;
// A setting stepped is sent once the finger stops, and held until the toilet is read again (every 30 s or so).
const TL_SEND = 600;
const TL_HOLD = 45000;
const TL_ASK = 4000;
// After a cleaning is started, its next steps stay at hand.
const TL_CLEANING = 10 * 60000;
const TL_COMMANDS = [
  ["shower", "mdi:shower-head", "blue"],
  ["lady", "mdi:water", "blue"],
  ["dryer", "mdi:hair-dryer", "amber"],
  ["stop", "mdi:stop-circle-outline", "grey"],
  ["flush", "mdi:toilet", "blue"],
  ["flush_small", "mdi:water-outline", "blue"],
  ["lid", "mdi:arrow-up-down", "grey"],
  ["odour", "mdi:air-filter", "green"],
];
const TL_SEATED = ["shower", "lady", "dryer"];

class ToiletCard extends IlCard {
  static tag = "toilet-card";
  static i18n = TL_I18N;
  static defaults = {
    show_presence: false,
    settings: "open",
    night_light: "folded",
    more: "folded",
    usage: "open",
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    animations: true,
  };

  getCardSize() {
    return this._items?.state === "none" ? 3 : 9;
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    // What was stepped goes out now; the rest is forgotten.
    for (const role of Object.keys(this._sending || {})) this._send(role);
    clearTimeout(this._later);
    this._just = {};
    this._ask = null;
  }

  // Drawn again once the soonest of the short-lived states is over.
  _wake(ms) {
    clearTimeout(this._later);
    this._later = setTimeout(() => this._again(), ms + 20);
  }

  _collect() {
    const now = Date.now();
    const live = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => (v.until ?? v) > now));
    this._just = live(this._just);
    this._want = live(this._want);
    if (this._ask && this._ask.until <= now) this._ask = null;
    const m = tlModel({ hass: this._hass, config: this._config, just: this._just, now, gone: ilGone });
    // The toilet now says what was asked for: its own value counts again.
    for (const [role, w] of Object.entries(this._want)) if (m.level(role).v === w.v && !this._sending?.[role]) delete this._want[role];
    m.now = (role) => this._want[role]?.v ?? m.level(role).v;
    m.light = m.now("light");
    m.lit = m.light === 1 || !!m.lamp;
    const left = [...Object.values(this._just), ...Object.values(this._want).map((w) => w.until), this._ask?.until].filter(Boolean).map((t) => t - now);
    if (left.length) this._wake(Math.min(...left));
    return m;
  }

  _press(m, role) {
    if (m.ids[`b_${role}`]) rcCall(this._hass, "button", "press", { entity_id: m.ids[`b_${role}`] });
  }

  _command(role) {
    const m = this._items;
    if (role === "light") return this._light(m);
    if (role === "lid" && !m.ids.b_lid) return this._lid(m);
    this._press(m, role);
    if (role === "stop") this._just = {};
    if (role === "flush" || role === "flush_small" || role === "odour" || (m.shown && TL_SEATED.includes(role) && !m.tells(role))) this._just = { ...this._just, [role]: Date.now() + TL_SHOW };
    this._again();
  }

  // Off, when someone comes near, on: one press each. A toilet with a single button just gets the press.
  _light(m) {
    if (!m.ids.b_light_on) {
      if (m.ids.light) return this._set("light", m.light === 0 && m.level("light").max > 1 ? 2 : m.light === 1 ? 0 : 1);
      if (m.ids.b_light) return this._press(m, "light");
      return rcCall(this._hass, "light", "toggle", { entity_id: m.ids.ambient });
    }
    const v = m.light === 0 && m.ids.b_light_auto ? 2 : m.light === 1 ? 0 : 1;
    this._press(m, ["light_off", "light_on", "light_auto"][v]);
    if (m.ids.light) this._want = { ...this._want, light: { v, until: Date.now() + TL_HOLD } };
    this._again();
  }

  // Down when it is up, else up. A toilet that does not tell gets one, then the other.
  _lid(m) {
    if (m.ids.lid) return this._set("lid", m.now("lid") > 0 ? 0 : m.level("lid").max);
    this._up = !(m.lid ?? this._up);
    this._press(m, this._up ? "lid_open" : "lid_close");
  }

  _step(role, by) {
    const m = this._items;
    const { min, max } = m.level(role);
    const from = m.now(role);
    if (from == null && !m.assumed(role)) return;
    // A level never sent starts at the first one.
    const v = from == null ? Math.max(min, 1) : Math.min(max, Math.max(min, from + by));
    if (v !== from) this._set(role, v);
  }

  _set(role, v) {
    const m = this._items;
    this._want = { ...this._want, [role]: { v, until: Date.now() + TL_HOLD } };
    clearTimeout(this._sending?.[role]?.timer);
    this._sending = { ...this._sending, [role]: { action: tlSetting(m.entity(role), v), timer: setTimeout(() => this._send(role), TL_SEND) } };
    this._again();
  }

  _send(role) {
    const { action, timer } = this._sending[role];
    clearTimeout(timer);
    delete this._sending[role];
    const { [role]: want } = this._want;
    // Home Assistant tells a failure: the card goes back to what the toilet says.
    Promise.resolve(this._hass.callService(...action)).catch(() => {
      if (!want || this._want[role] !== want) return;
      delete this._want[role];
      this._again();
    });
  }

  // What cannot be undone is asked twice: the button says so for a few seconds.
  _care(role) {
    const m = this._items;
    if (["descale", "clean", "filter"].includes(role) && this._ask?.role !== role) this._ask = { role, until: Date.now() + TL_ASK };
    else {
      this._ask = null;
      this._press(m, role);
      if (role === "clean" && m.ids.b_next) this._cleaning = Date.now() + TL_CLEANING;
    }
    this._again();
  }

  _scene(m, night, uid) {
    // A level brought to the 0 to 4 of the drawing.
    const n = (role, none) => {
      const { min, max } = m.level(role);
      return m.now(role) == null || max === min ? none : ((m.now(role) - min) / (max - min)) * 4;
    };
    const lady = m.state === "lady" ? "lady_" : "";
    const light = m.lamp?.color || (m.lit ? TL_COLORS[m.now("color") ?? 1] || TL_COLORS[1] : null);
    return tlScene(m.state, { light, glow: m.lamp?.glow ?? n("brightness", 3), lid: m.shown ? m.lid : null, power: n(`${lady}pressure`, 2), reach: n(`${lady}position`, 2), warm: n("seat", 0) > 0 }, night, uid);
  }

  _status(m) {
    if (m.state === "none") return "";
    return this._t({ shower: "shower", lady: "shower", dryer: "dryer", flush: "flush", odour: "odour", descaling: "descale", cleaning: "cleaning" }[m.state] || `st_${m.state}`);
  }

  // "18 days", with the plural of the language.
  _unit(n, unit) {
    return ilIntl(Intl.NumberFormat, this._lang(), { style: "unit", unit, unitDisplay: "long", maximumFractionDigits: 0 }).format(n);
  }

  _due(c) {
    return c.days > 0 ? this._unit(c.days, "day") : this._t("due");
  }

  // The word of a list, in the language of Home Assistant: "" for a figure.
  _word(m, role) {
    const v = m.now(role);
    const { options } = m.level(role);
    return v == null || !options ? "" : (this._hass.formatEntityState?.(m.entity(role), options[v]) ?? options[v]);
  }

  _sub(m) {
    const level = (...roles) => roles.filter((r) => m.now(r) != null).map((r) => `${this._t(r)} ${this._word(m, r) || this._fmt(m.now(r))}`).join(" · ");
    if (m.state === "none" || m.state === "offline") return "";
    if (m.state === "error") return m.errors.map((e) => this._t(e)).join(" · ");
    if (m.state === "descaling") return m.step === 3 && m.left ? this._unit(m.left, "minute") : this._t(`p${m.step}`);
    if (m.state === "cleaning") return m.cleaned == null ? m.model : `${this._fmt(m.cleaned)} %`;
    if (m.state === "shower") return [level("pressure"), m.showered == null ? "" : `${this._fmt(m.showered)} %`].filter(Boolean).join(" · ") || m.model;
    if (m.state === "lady") return level("lady_pressure") || this._t("lady");
    if (m.state === "dryer") return level("dryer_temperature") || m.model;
    if (m.state === "busy") return this._t("seated");
    if (m.lit) return this._t("lit");
    return m.descale ? `${this._t("descale")} · ${this._due(m.descale)}` : m.model;
  }

  // One command: outlined, its icon and frame in its colour while it runs.
  _act(role, icon, tone, on, label, note = "", off = false) {
    return `<button class="act t-${tone}" data-cmd="${role}" data-k="cmd-${role}" aria-pressed="${on}"${off ? " disabled" : ""}><ha-icon icon="${icon}"></ha-icon><span>${rcEsc(label)}</span>${note ? `<small>${rcEsc(note)}</small>` : ""}</button>`;
  }

  _commands(m) {
    const has = (r) => m.ids[`b_${r}`] || (r === "lid" && (m.ids.lid || m.ids.b_lid_open));
    const rows = TL_COMMANDS.filter(([r]) => has(r)).map(([role, icon, tone]) => {
      const on = m.doing === role || !!this._just[role];
      // A greyed button would tell that nobody is there: only when the card may tell it.
      const off = m.shown && m.ids[`b_${role}`] ? !m.usable(`b_${role}`) : false;
      return this._act(role, icon, tone, on, this._t(role), "", off);
    });
    if (m.ids.b_light || m.ids.b_light_on || m.ids.light || m.ids.ambient) rows.push(this._act("light", "mdi:lightbulb-night-outline", "cyan", m.lit, this._t("light"), m.light == null ? "" : this._t(["off", "on", "auto"][m.light] || "on")));
    if (!rows.length) return "";
    const hint = m.needsSeat && TL_SEATED.some((r) => m.ids[`b_${r}`]) && !m.seated ? `<div class="mut note">${rcEsc(this._t("once_seated"))}</div>` : "";
    return `<div class="acts n${Math.min(rows.length, 4)}">${rows.join("")}</div>${hint}`;
  }

  _setting(m, role) {
    const v = m.now(role);
    const { min, max, options } = m.level(role);
    const word = this._word(m, role);
    const name = this._t(role);
    // On or off: one button.
    if (min === 0 && max === 1 && !options) return `<div class="set"><span class="cn sv">${rcEsc(name)}</span><button class="btn tg" role="switch" aria-checked="${v === 1}" aria-label="${rcEsc(name)}" data-role="${role}" data-by="${v === 1 ? -1 : 1}" data-k="${role}tg"${v == null && !m.assumed(role) ? " disabled" : ""}>${rcEsc(v == null ? "–" : this._t(v ? "on" : "off"))}</button></div>`;
    const tone = /temperature|seat|fan/.test(role) ? "amber" : "blue";
    const text = v == null ? "–" : word || this._t("of", { n: this._fmt(v), m: this._fmt(max) });
    const bars = Array.from({ length: Math.max(1, max - min + (min > 0 ? 1 : 0)) }, (_, i) => `<i${v != null && i < v - min + (min > 0 ? 1 : 0) ? ' class="on"' : ""}></i>`).join("");
    const button = (by, icon, key, off) => `<button class="stp" data-role="${role}" data-by="${by}" data-k="${role}${by}" aria-label="${rcEsc(this._t(key, { name }))}"${off ? " disabled" : ""}><ha-icon icon="${icon}"></ha-icon></button>`;
    return `<div class="set t-${tone}">${button(-1, "mdi:minus", "less", v == null || v <= min)}<div class="sv"><div class="sn"><span class="cn">${rcEsc(name)}</span><span class="mut">${rcEsc(text)}</span></div><div class="bars">${bars}</div></div>${button(1, "mdi:plus", "plus", v == null ? !m.assumed(role) : v >= max)}</div>`;
  }

  _settings(m) {
    const list = (roles) => roles.filter((r) => m.ids[r] && m.usable(r));
    const fold = (key, roles) => (list(roles).length ? this._fold(key, this._t(key), "", () => `<div class="sets">${list(roles).map((r) => this._setting(m, r)).join("")}</div>`) : "");
    return fold("settings", TL_MAIN) + this._nightLight(m) + fold("more", TL_MORE);
  }

  // The night light: its brightness, and its colours as they are on the toilet.
  _nightLight(m) {
    if (!m.ids.color && !m.ids.brightness) return "";
    const now = m.now("color");
    return this._fold("night_light", this._t("light"), m.light == null ? "" : this._t(["off", "on", "auto"][m.light] || "on"), () => {
      const dots = TL_COLORS.map((c, i) => `<button class="dot" style="--d:${c}" data-color="${i}" data-k="color${i}" aria-pressed="${now === i}" title="${rcEsc(this._t(`c${i}`))}" aria-label="${rcEsc(this._t(`c${i}`))}"></button>`);
      return `<div class="sets">${m.ids.brightness ? this._setting(m, "brightness") : ""}${m.ids.color ? `<div class="dots" role="group" aria-label="${rcEsc(this._t("color"))}">${dots.join("")}</div>` : ""}<div class="mut">${rcEsc(this._t("light_note"))}</div></div>`;
    });
  }

  _careTile(icon, name, c, note) {
    const bar = c.pct == null ? "" : `<div class="trk"><div style="width:${c.pct.toFixed(0)}%"></div></div>`;
    return `<div class="k care t-${c.tone}"><span class="kn"><ha-icon icon="${icon}"></ha-icon><span class="mut">${rcEsc(name)}</span></span><b>${rcEsc(this._due(c))}</b>${bar}${note ? `<span class="mut">${rcEsc(note)}</span>` : ""}</div>`;
  }

  _day(t) {
    return this._date(t, { day: "numeric", month: "short", year: "numeric" }, rcZone(this._hass));
  }

  _btn(role, icon, key) {
    const ask = this._ask?.role === role;
    return `<button class="btn${ask ? " ask" : ""}" data-care="${role}" data-k="care-${role}"><ha-icon icon="${icon}"></ha-icon>${rcEsc(this._t(ask ? "again" : key))}</button>`;
  }

  _maintenance(m) {
    const tiles = [];
    if (m.descale) tiles.push(this._careTile("mdi:water-remove", this._t("descale"), m.descale, m.descale.last ? this._t("last", { d: this._day(m.descale.last) }) : ""));
    if (m.filter) tiles.push(this._careTile("mdi:air-filter", this._t("filter"), m.filter, m.filter.days > 0 ? this._t("next", { d: this._date(Date.now() + m.filter.days * 86400000, { month: "short", year: "numeric" }, rcZone(this._hass)) }) : ""));
    const has = (r) => m.ids[`b_${r}`];
    // Its next steps: after a start from the card, no sensor tells them.
    const cleaning = this._cleaning > Date.now();
    const buttons = [
      has("descale") && this._btn("descale", "mdi:water-remove", "a_descale"),
      has("clean") && m.state !== "cleaning" && this._btn("clean", "mdi:spray-bottle", "a_clean"),
      m.state === "cleaning" && has("clean_stop") && this._btn("clean_stop", "mdi:spray-bottle", "a_stop"),
      cleaning && has("next") && this._btn("next", "mdi:skip-next-circle-outline", "a_next"),
      m.filter && m.filter.days <= 30 && has("filter") && this._btn("filter", "mdi:air-filter", "a_filter"),
    ].filter(Boolean);
    // Descaling put off too long: the toilet stops its shower.
    const blocked = m.descale && m.descale.days <= 0 && m.restricted != null ? this._tile({ icon: "mdi:shower-head", name: this._t("blocked"), state: this._due({ days: m.restricted }), tone: "red" }) : "";
    const update = m.update ? this._tile({ icon: "mdi:chip", name: this._t("firmware"), state: this._t("update"), tone: "blue" }) : "";
    if (!tiles.length && !buttons.length && !update) return "";
    return `${this._sec(this._t("care"))}<div class="stack">${blocked}${tiles.length ? `<div class="b2">${tiles.join("")}</div>` : ""}${update}</div>${buttons.length ? `<div class="btns">${buttons.join("")}</div>` : ""}`;
  }

  // A descaling under way: what is left of it, and the steps the toilet waits for.
  _descaling(m) {
    const [name, value] = m.step === 3 && m.left ? [this._t("left"), this._unit(m.left, "minute")] : m.progress != null ? [this._t("progress"), `${this._fmt(m.progress)} %`] : ["", this._t("descale")];
    const bar = m.progress == null ? "" : `<div class="trk t-violet"><div style="width:${Math.min(100, Math.max(0, m.progress))}%"></div></div>`;
    const buttons = [["confirm", "mdi:check-circle-outline"], ["later", "mdi:clock-outline"], ["cancel", "mdi:close-circle-outline"]].filter(([r]) => m.ids[`b_${r}`] && (m.step < 3 || r === "cancel")).map(([r, icon]) => this._btn(r, icon, `a_${r}`));
    return `${this._lead(name, value, "", this._t(`p${m.step}`), m.model, "violet")}${bar}${buttons.length ? `<div class="btns">${buttons.join("")}</div>` : ""}`;
  }

  _usage(m) {
    if (!m.usage.length) return "";
    return this._fold("usage", this._t("usage"), "", () => `<div class="b3">${m.usage.map(([k, v]) => this._figure(this._t(k === "descalings" ? "descale" : k), this._fmt(v))).join("")}</div>`);
  }

  _body(m) {
    if (m.state === "none" || m.state === "offline") return `<div class="hint">${rcEsc(this._t(m.state === "none" ? "no_toilet" : "offline_hint"))}${m.hint ? `<br><small>${rcEsc(m.hint)}</small>` : ""}</div>`;
    const errors = m.errors.length ? `<div class="stack top">${m.errors.map((e) => this._tile({ icon: "mdi:alert-circle", name: this._t(e), state: this._t("reported"), tone: "red" })).join("")}</div>` : "";
    if (m.step) return errors + this._descaling(m);
    return errors + this._commands(m) + this._settings(m) + this._maintenance(m) + this._usage(m);
  }

  _parts(m) {
    const { ids, level, assumed, entity, tells, usable, now, lid, ...rest } = m;
    // What only works once seated is left out while the card keeps it to itself.
    const roles = Object.keys(ids).map((r) => [r, now(r), m.shown || !TL_SEATED.includes(r.slice(2)) ? usable(r) : null]);
    return [rest, m.shown ? lid : null, roles, this._just, this._ask?.role, this._cleaning > Date.now(), this._open_settings, this._open_night_light, this._open_more, this._open_usage, this._night(), this._dark(), new Date().toDateString()];
  }

  _draw(m) {
    if (!this._changed(this._parts(m))) return;
    this._paint(m.state, this._head(m, this._sub(m), this._status(m)) + this._body(m), "", this._dark() ? " dk" : "");
    this._fitPill();
  }

  _bindAfter(root) {
    super._bindAfter(root);
    this._bindClicks(root, "[data-cmd]", ({ cmd }) => this._command(cmd));
    this._bindClicks(root, "[data-by]", ({ role, by }) => this._step(role, Number(by)));
    this._bindClicks(root, "[data-color]", ({ color }) => this._set("color", Number(color)));
    this._bindClicks(root, "[data-care]", ({ care }) => this._care(care));
  }

  static styles = `${IlCard.styles}
    ha-card.lvl-ready, ha-card.lvl-free, ha-card.lvl-odour { --c: var(--green); } ha-card.lvl-busy, ha-card.lvl-dryer { --c: var(--amber); } ha-card.lvl-shower, ha-card.lvl-lady, ha-card.lvl-flush, ha-card.lvl-cleaning { --c: var(--blue); } ha-card.lvl-descaling { --c: var(--violet); } ha-card.lvl-error { --c: var(--red); }
    .banner { --g1: #a7b9b6; --g2: #879d99; --n1: #4d615e; --n2: #364845; }
    .acts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .acts.n1 { grid-template-columns: minmax(0, 1fr); } .acts.n2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .acts.n3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .act { all: unset; cursor: pointer; box-sizing: border-box; min-width: 0; min-height: 66px; padding: 6px 2px; border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-align: center;
           font-size: 11.5px; font-weight: 500; line-height: 1.2; color: var(--primary-text-color); border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .act ha-icon { --mdc-icon-size: 22px; } .act span { max-width: 100%; overflow-wrap: anywhere; } .act small { font-size: 11px; font-weight: 500; color: var(--secondary-text-color); }
    .act:hover { background: color-mix(in srgb, var(--t) 8%, transparent); }
    .act[aria-pressed="true"] { border-color: var(--t); color: color-mix(in srgb, var(--t) 75%, var(--primary-text-color)); font-weight: 600; }
    .act:disabled, .stp:disabled, .tg:disabled { cursor: default; opacity: .45; background: none; }
    .act:focus-visible, .stp:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .acts.n1 .act { flex-direction: row; gap: 8px; min-height: 44px; }
    .note { margin: 6px 2px 0; }
    .top { margin-top: 12px; }
    .sets { display: flex; flex-direction: column; gap: 10px; }
    .set { display: flex; align-items: center; gap: 10px; } .sv { flex: 1; min-width: 0; } .sn { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 5px; } .sn .mut { flex: none; }
    .stp { all: unset; flex: none; cursor: pointer; box-sizing: border-box; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--primary-text-color); border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .stp ha-icon { --mdc-icon-size: 18px; } .stp:hover { background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
    .tg { flex: none; min-width: 72px; } .tg[aria-checked="true"] { border-color: var(--green); color: color-mix(in srgb, var(--green) 75%, var(--primary-text-color)); font-weight: 600; }
    .bars { display: flex; gap: 4px; } .bars i { flex: 1; height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--primary-text-color) 14%, transparent); } .bars i.on { background: var(--t); }
    .dots { display: flex; justify-content: space-between; gap: 6px; padding: 2px; }
    .dot { all: unset; cursor: pointer; flex: none; box-sizing: border-box; width: 34px; height: 34px; border-radius: 50%; background: var(--d); border: 1px solid color-mix(in srgb, var(--primary-text-color) 30%, transparent); }
    .dot[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color, #fff)), 0 0 0 4px var(--primary-text-color); } .dot:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 5px; }
    .b2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
    .kn { display: flex; align-items: center; gap: 5px; min-width: 0; color: var(--t); } .kn ha-icon { flex: none; --mdc-icon-size: 16px; } .care b { font-size: 17px; }
    .trk { height: 8px; margin: 7px 0 5px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 14%, transparent); } .trk div { height: 100%; border-radius: 4px; background: var(--t); }
    .btn.ask { border-color: var(--amber); color: color-mix(in srgb, var(--amber) 75%, var(--primary-text-color)); }
    @container (max-width: 300px) { .acts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @keyframes tl-jet { to { stroke-dashoffset: -12; } }
    @keyframes tl-drop { 0% { transform: translateY(3px); opacity: 0 } 40% { opacity: 1 } 100% { transform: translateY(-4px); opacity: 0 } }
    @keyframes tl-air { 0%, 100% { transform: translateX(2px); opacity: .55 } 50% { transform: translateX(-3px); opacity: 1 } }
    @keyframes tl-swirl { 0%, 100% { transform: translateY(-2px) } 50% { transform: translateY(2px) } }
    @keyframes tl-smell { 0% { transform: translateX(-3px); opacity: 0 } 50% { opacity: .9 } 100% { transform: translateX(8px); opacity: 0 } }
    @keyframes tl-bub { 0% { transform: translateY(5px); opacity: 0 } 50% { opacity: 1 } 100% { transform: translateY(-5px); opacity: 0 } }
    @keyframes tl-glow { 0%, 100% { opacity: 1 } 50% { opacity: .55 } }
    @keyframes tl-brush { 0%, 100% { transform: translateX(6px) } 50% { transform: translateX(-3px) } }
    .brush { animation: tl-brush 2s ease-in-out infinite; }
    .jet { animation: tl-jet .6s linear infinite; } .drop { animation: tl-drop 1.2s ease-out infinite; } .air { animation: tl-air 2s ease-in-out infinite; } .swirl { animation: tl-swirl .6s ease-in-out infinite; }
    .smell { animation: tl-smell 2s linear infinite; } .bub { animation: tl-bub 2s ease-in-out infinite; } .lamp { animation: tl-glow 4s ease-in-out infinite; } .warn { animation: tl-glow 2s ease-in-out infinite; }
    .p1 { animation-delay: -.7s; } .p2 { animation-delay: -1.3s; }
  `;
}

const tlSchema = (booleans) => (lang) => [
  { name: "title", selector: { text: {} } },
  { name: "device", selector: { device: { filter: TL_PLATFORMS.map((integration) => ({ integration })) } } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...["settings", "night_light", "more", "usage"].map((key) => ilSelect(TL_I18N, lang, key, ["open", "folded", "none"], "fold")),
  ...rcBooleans(...booleans),
  ilSelect(TL_I18N, lang, "illustration_theme", ["auto", "day", "night"]),
  ...rcAdvanced(TL_I18N, lang, "language"),
];
const TL_HELPERS = ["show_presence", "zoom", "language"];
const TL_BOOLEANS = ["show_presence", "show_title", "show_subtitle", "illustration", "animations"];

rcRegister(ToiletCard, rcEditor({ card: ToiletCard, helpers: TL_HELPERS, schema: tlSchema(TL_BOOLEANS) }), "Toilet Card", "A smart shower toilet: its commands, the settings of the shower, descaling and filter");

// ── Mini card ────────────────────────────────────────────────────────────────
// The illustrated header alone; its zoom button opens the full card.
class ToiletMiniCard extends rcMini(ToiletCard, "toilet-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 2;
  }

  _drawMini(m) {
    if (!this._changed(["mini", ...this._parts(m)])) return;
    const sub = m.state === "none" ? this._t("no_toilet") : this._sub(m);
    this._paint(m.state, this._head(m, sub, this._status(m)), "", `${this._dark() ? " dk" : ""}${this._config.illustration === false ? "" : " alone"}`);
    this._fitPill();
  }
}

rcRegister(ToiletMiniCard, rcEditor({ card: ToiletMiniCard, helpers: TL_HELPERS, schema: tlSchema([...TL_BOOLEANS, "zoom"]) }), "Toilet Mini Card", "A smart shower toilet at a glance, with a zoom to the full card");
