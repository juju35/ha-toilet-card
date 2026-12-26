import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ALBA, BRANDS, brand, makeHass, MERA, NOW, toilet } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const tl = load({ now: NOW });
const { cards } = tl;
const TAGS = ["toilet-card", "toilet-mini-card"];
const json = (v) => JSON.parse(JSON.stringify(v));
// The clock is fixed: a card left with something short-lived would wake for ever.
const made = [];
afterEach(() => {
  for (const card of made.splice(0)) card.disconnectedCallback();
});
const make = (tag, config = {}, hass = makeHass()) => {
  const card = new cards[tag]();
  made.push(card);
  card.attachShadow();
  const nodes = {};
  card.shadowRoot.querySelector = (s) => (nodes[s] ||= fakeNode());
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  return card;
};
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/g, "");
const model = (list, config = {}, just = {}) => tl.tlModel({ hass: makeHass(list), config, just, now: NOW, gone: tl.ilGone });
const state = (...a) => model(...a).state;
const SEEN = { show_presence: true };
const B = (name) => `binary_sensor.${name}`;
const SEATED = { [B("user_sitting")]: "on", "button.toggle_anal_shower": "unknown", "button.toggle_lady_shower": "unknown", "button.toggle_dryer": "unknown" };

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of TAGS) assert.ok(tl.customElements.get(tag) && tl.customElements.get(`${tag}-editor`), tag);
  assert.deepEqual(json(tl.window.customCards.map((c) => c.type)), TAGS);
});

test("roles: every entity of both models finds its own, once", () => {
  for (const m of [MERA, ALBA]) {
    const list = toilet(m);
    const roles = list.map((e) => [e.id, tl.tlRole(e.id, e.state.attributes.friendly_name)]);
    // The sensor that doubles a setting of Alba has no role: the setting itself is read.
    assert.deepEqual(roles.filter(([, r]) => !r).map(([id]) => id), m === ALBA ? ["sensor.geberit_aquaclean_active_spray_intensity"] : []);
    const named = roles.map(([, r]) => r).filter(Boolean);
    assert.equal(new Set(named).size, named.length);
  }
});

test("roles: a second toilet, and an entity whose id was changed", () => {
  assert.equal(tl.tlRole("binary_sensor.geberit_aquaclean_user_sitting_2", ""), "seated");
  assert.equal(tl.tlRole("button.my_own_name", "Geberit AquaClean Toggle Lid"), "b_lid");
  assert.equal(tl.tlRole("sensor.geberit_aquaclean_user_sitting", ""), null, "another domain");
});

test("discovery: the first toilet, the chosen device, the entities of the YAML, never the hidden ones", () => {
  const hass = makeHass([...toilet(MERA), ...toilet(ALBA, {}, { device: "two", end: "_2" })]);
  assert.equal(tl.tlDiscover(hass, {}).ids.b_lid, "button.geberit_aquaclean_toggle_lid");
  assert.equal(tl.tlDiscover(hass, { device: "two" }).ids.seated, "binary_sensor.geberit_aquaclean_user_sitting_2");
  assert.equal(tl.tlDiscover(hass, { entities: { shower: "binary_sensor.mine", nothing: "" } }).ids.shower, "binary_sensor.mine");
  // Home Assistant gives a new registry when an entity changes.
  hass.entities = { ...hass.entities, "button.geberit_aquaclean_toggle_lid": { ...hass.entities["button.geberit_aquaclean_toggle_lid"], hidden: true } };
  assert.equal(tl.tlDiscover(hass, {}).ids.b_lid, undefined);
  assert.equal(state([]), "none");
});

test("states: what comes first", () => {
  assert.equal(state(toilet()), "ready");
  assert.equal(state(toilet(), SEEN), "free");
  assert.equal(state(toilet(MERA, SEATED), SEEN), "busy");
  assert.equal(state(toilet(MERA, { ...SEATED, [B("dryer_running")]: "on" }), SEEN), "dryer");
  assert.equal(state(toilet(), {}, { flush: NOW + 1 }), "flush");
  assert.equal(state(toilet(MERA, { "sensor.descaling_state": "2" })), "descaling");
  assert.equal(state(toilet(ALBA, { "sensor.descaling_status": "Waiting for descaler" })), "descaling");
  assert.equal(state(toilet(ALBA, { "sensor.descaling_status": "Done" })), "ready");
  assert.equal(state(toilet(ALBA, { "sensor.spray_arm_cleaning_status": "Cleaning" })), "cleaning");
  assert.equal(state(toilet(ALBA, { [B("water_pump_error")]: "on" })), "error");
  assert.equal(state(toilet(MERA, { [B("user_sitting")]: "unavailable" })), "offline");
});

test("presence is kept to itself: seated or not, showering or not, the card is the same", () => {
  const busy = { ...SEATED, [B("anal_shower_running")]: "on", "sensor.total_aquaclean_uses": "1285", "sensor.anal_shower_progress": "40" };
  for (const tag of TAGS)
    for (const m of [MERA, ALBA]) {
      const own = Object.fromEntries(Object.entries(busy).filter(([k]) => k in m));
      const strip = (list) => html(make(tag, {}, makeHass(list))).replace(/il\w+?_[ws]\d+/g, "");
      assert.equal(strip(toilet(m)), strip(toilet(m, own)), tag);
    }
  const seen = html(make("toilet-card", SEEN, makeHass(toilet(MERA, busy))));
  assert.match(seen, /aria-pressed="true"[^>]*><ha-icon icon="mdi:shower-head"/);
  assert.match(html(make("toilet-card", SEEN)), /data-cmd="shower"[^>]* disabled/);
});

test("an update that only tells someone sat down does not even redraw the card", () => {
  const card = make("toilet-card");
  card.shadowRoot.innerHTML = "same";
  card.hass = makeHass(toilet(MERA, { ...SEATED, [B("anal_shower_running")]: "on" }));
  assert.equal(card.shadowRoot.innerHTML, "same");
});

test("the time that goes by does not redraw the card while it shows the same", () => {
  let now = NOW;
  const later = load({ now: () => now });
  for (const tag of TAGS) {
    const card = new later.cards[tag]();
    made.push(card);
    card.setConfig({ type: `custom:${tag}` });
    let draws = 0;
    const paint = card._paint;
    card._paint = function (...args) {
      draws++;
      return paint.apply(this, args);
    };
    for (let i = 0; i < 180; i++, now += 160) card.hass = makeHass();
    assert.equal(draws, 1, tag);
  }
});

test("the commands press the buttons of the toilet; a model shows only its own", () => {
  const hass = makeHass();
  const card = make("toilet-card", {}, hass);
  card._command("flush");
  assert.deepEqual(json(hass.calls), [["button", "press", { entity_id: "button.geberit_aquaclean_trigger_flush_manually" }]]);
  assert.match(html(card), /lvl-flush/);
  const alba = html(make("toilet-card", {}, makeHass(toilet(ALBA))));
  for (const cmd of ["flush", "lid", "dryer", "light"]) assert.ok(!alba.includes(`data-cmd="${cmd}"`), cmd);
});

test("the night light goes from off to near, on, then off", () => {
  const press = (v) => {
    const hass = makeHass(toilet(MERA, { "number.orientation_light_activation": String(v) }));
    make("toilet-card", {}, hass)._command("light");
    return hass.calls[0][2].entity_id.replace("button.geberit_aquaclean_orientation_light_", "");
  };
  assert.deepEqual([0, 2, 1].map(press), ["when_approached", "on", "off"]);
});

test("the header has the light of the toilet: its colour when on, none otherwise", () => {
  const draw = (on, color) => html(make("toilet-mini-card", {}, makeHass(toilet(MERA, { "number.orientation_light_activation": String(on), "number.orientation_light_color": String(color) }))));
  assert.ok(draw(1, 2).includes(tl.TL_COLORS[2]));
  assert.ok(!draw(2, 2).includes(tl.TL_COLORS[2]));
});

test("a setting stepped several times is sent once, within its limits, and shown at once", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const hass = makeHass();
  const card = make("toilet-card", {}, hass);
  for (let i = 0; i < 5; i++) card._step("pressure", 1);
  assert.match(html(card), /4 of 4/);
  assert.equal(hass.calls.length, 0);
  t.mock.timers.tick(700);
  assert.deepEqual(json(hass.calls), [["number", "set_value", { entity_id: "number.geberit_aquaclean_anal_shower_pressure", value: 4 }]]);
});

test("a setting still to send goes out when the card is left", () => {
  const hass = makeHass();
  const card = make("toilet-card", {}, hass);
  card._step("temperature", -1);
  card.disconnectedCallback();
  assert.equal(hass.calls[0][2].value, 3);
});

test("a descaling, a cleaning and a filter reset are asked twice", () => {
  const hass = makeHass();
  const card = make("toilet-card", {}, hass);
  card._care("descale");
  assert.equal(hass.calls.length, 0);
  assert.match(html(card), /Tap again/);
  card._care("descale");
  assert.equal(hass.calls[0][2].entity_id, "button.geberit_aquaclean_prepare_descaling");
  assert.ok(!html(card).includes('data-care="next"'));
  card._care("clean");
  card._care("clean");
  assert.match(html(card), /data-care="next"/);
});

test("care: the days left, the share of the period, the filter to change", () => {
  const m = model(toilet());
  assert.deepEqual([m.descale.days, m.descale.tone, m.descale.pct], [18, "amber", 11]);
  assert.equal(m.filter.tone, "green");
  assert.equal(model(toilet(MERA, { "sensor.last_descale": "Never" })).descale.pct, null);
  assert.deepEqual([tl.tlDate("28.07.2026"), tl.tlDate("Never"), tl.tlDate("2026-04-02")], [Date.UTC(2026, 6, 28, 12), null, Date.UTC(2026, 3, 2)]);
  assert.ok(!html(make("toilet-card")).includes('data-care="filter"'));
  assert.match(html(make("toilet-card", {}, makeHass(toilet(MERA, { "sensor.days_until_filter_change": "5" })))), /data-care="filter"/);
});

test("a late descaling says when the shower stops", () => {
  assert.match(html(make("toilet-card", {}, makeHass(toilet(MERA, { "sensor.days_until_next_descale": "0", "sensor.days_until_shower_restricted": "9" })))), /Shower blocked soon[\s\S]*9 days/);
});

test("a descaling under way leaves only its own steps", () => {
  const at = (step, more = {}) => html(make("toilet-card", {}, makeHass(toilet(MERA, { "sensor.descaling_state": String(step), ...more }))));
  assert.match(at(2), /Waiting for the descaler[\s\S]*data-care="confirm"/);
  const run = at(3, { "sensor.descaling_duration": "24" });
  assert.match(run, /24 minutes/);
  assert.ok(!run.includes("data-cmd=") && !run.includes('data-care="confirm"'));
});

test("the scene follows the state, the jet and the theme; ids are unique to the card", () => {
  const look = { light: null, glow: 3, power: 2, reach: 2, warm: false };
  const draw = (state, more = {}, night = false) => tl.tlScene(state, { ...look, ...more }, night, "u_");
  assert.match(draw("shower").scene, /class="jet"/);
  assert.doesNotMatch(draw("free").scene, /class="(jet|air|bub|swirl)/);
  assert.notEqual(draw("shower", { power: 0 }).scene, draw("shower", { power: 4 }).scene);
  assert.notEqual(draw("shower", { reach: 0 }).scene, draw("shower", { reach: 4 }).scene);
  assert.notEqual(draw("free", {}, true).back, draw("free").back);
  const out = draw("error", { light: "#117aff" });
  const ids = [...`${out.scene}${out.back}`.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test("every language draws both cards in every state, without a hole nor a missing key", () => {
  const lists = [toilet(), toilet(MERA, { "sensor.descaling_state": "3", "sensor.descaling_duration": "24" }), toilet(MERA, { ...SEATED, [B("lady_shower_running")]: "on" }), toilet(ALBA, { [B("water_pump_error")]: "on" }), []];
  for (const language of Object.keys(tl.TL_I18N)) {
    assert.deepEqual(Object.keys(tl.TL_I18N[language]).sort(), Object.keys(tl.TL_I18N.en).sort(), language);
    for (const tag of TAGS)
      for (const list of lists) {
        const out = html(make(tag, { ...SEEN, language, more: "open", night_light: "open" }, makeHass(list)));
        assert.doesNotMatch(out, /undefined|NaN|\[object|\{\w+\}|Invalid/, `${language} ${tag}`);
      }
  }
});

test("what comes from the YAML or the toilet is never read as HTML", () => {
  const list = toilet(MERA, { "sensor.model": "<img src=x>", [B("user_sitting")]: "unavailable", [B("ble_connected")]: ["off", { error_hint: "<i>hint</i>" }] });
  assert.doesNotMatch(html(make("toilet-card", { title: "<b>x</b>" }, makeHass(list))), /<img|<b>x|<i>hint/);
  assert.match(html(make("toilet-card", {}, makeHass(list))), /&lt;i&gt;hint/);
});

// ── The other brands ─────────────────────────────────────────────────────────
const PLATFORMS = Object.keys(BRANDS);
const at = (platform, config = {}, values = {}) => {
  const hass = makeHass(brand(platform, values));
  return { hass, card: make("toilet-card", config, hass) };
};
const sent = (hass) => hass.calls.map(([d, s, x]) => [`${d}.${s}`, x.option ?? x.value ?? tail(x.entity_id)]);
const tail = (id) => id.split(".wc_")[1];

test("every other brand has a mock, and is found with its shower or its flush", () => {
  assert.deepEqual([...PLATFORMS, "geberit_aquaclean"].sort(), json(tl.TL_PLATFORMS).sort());
  for (const p of PLATFORMS) {
    const { ids } = tl.tlDiscover(makeHass(brand(p)), {});
    assert.ok(ids.b_shower || ids.b_flush, p);
    assert.equal(new Set(Object.values(ids)).size, Object.values(ids).length, p);
  }
});

test("no role is left without its entity in the mocks: a wrong key would hide a command", () => {
  const known = { viclean: 11, axent_toilet: 19, smart_toilet_ble: 20, toto_washlet: 17, toto_washlet_ir: 7, alpha_bidet_infrared: 6, jomoo_sq9650_ble: 12, smart_bidet: 22 };
  for (const p of PLATFORMS) assert.equal(Object.keys(tl.tlDiscover(makeHass(brand(p)), {}).ids).length, known[p], p);
});

test("levels: a number by its steps, a list of figures or of words, a switch", () => {
  const level = (id, state, attributes) => {
    const { v, min, max } = tl.tlLevel({ entity_id: id, state, attributes }, tl.ilGone);
    return [v, min, max];
  };
  assert.deepEqual(level("number.a", "60", { min: 0, max: 100, step: 20 }), [3, 0, 5]);
  assert.deepEqual(level("number.a", "2", { min: 1, max: 5, step: 1 }), [2, 1, 5]);
  assert.deepEqual(level("select.a", "4", { options: ["1", "2", "3", "4", "5"] }), [4, 1, 5]);
  assert.deepEqual(level("select.a", "off", { options: ["off", "1", "2"] }), [0, 0, 2]);
  assert.deepEqual(level("select.a", "medium", { options: ["off", "low", "medium", "high"] }), [2, 0, 3]);
  assert.deepEqual(level("switch.a", "on", {}), [1, 0, 1]);
  assert.deepEqual(level("number.a", "unknown", { min: 0, max: 4 }), [null, 0, 4]);
});

test("a level set gives back what was read, on every setting of every brand", () => {
  for (const p of PLATFORMS)
    for (const { state: st } of brand(p)) {
      const { v } = tl.tlLevel(st, tl.ilGone);
      if (!/^(number|select|switch)/.test(st.entity_id) || v == null) continue;
      const [domain, service, data] = tl.tlSetting(st, v);
      const back = domain === "switch" ? (service === "turn_on" ? "on" : "off") : String(data.option ?? data.value);
      assert.equal(back, st.state, st.entity_id);
    }
});

test("each kind of entity gets its own action", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const step = (p, role, by) => {
    const { hass, card } = at(p);
    card._step(role, by);
    t.mock.timers.tick(700);
    return sent(hass)[0];
  };
  assert.deepEqual(step("axent_toilet", "pressure", 1), ["select.select_option", "5"]);
  assert.deepEqual(step("axent_toilet", "lid_open", 1), ["select.select_option", "full_open"]);
  assert.deepEqual(step("smart_bidet", "pressure", -1), ["number.set_value", 40]);
  assert.deepEqual(step("viclean", "rotation", 1), ["switch.turn_on", "rotate"]);
  // Never sent yet: the first press gives it its first level.
  assert.deepEqual(step("toto_washlet", "pressure", 1), ["select.select_option", "1"]);
  assert.deepEqual(step("smart_toilet_ble", "temperature", 1), ["number.set_value", 1]);
});

test("the night light of a list, of a switch, of a button, and the lamp", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const light = (p, values) => {
    const { hass, card } = at(p, {}, values);
    card._command("light");
    t.mock.timers.tick(700);
    return sent(hass)[0];
  };
  assert.deepEqual(light("axent_toilet"), ["select.select_option", "on"]);
  assert.deepEqual(light("toto_washlet"), ["switch.turn_on", "bowl_light"]);
  assert.deepEqual(light("smart_toilet_ble"), ["button.press", "night_light"]);
  assert.ok(html(at("smart_toilet_ble").card).includes("rgb(160,60,255)"));
});

test("the lid: a list, one button, or one to open and one to close", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const axent = at("axent_toilet");
  axent.card._command("lid");
  t.mock.timers.tick(700);
  assert.deepEqual(sent(axent.hass)[0], ["select.select_option", "full_open"]);
  const name = ({ hass }, i) => hass.states[hass.calls[i][2].entity_id].attributes.friendly_name;
  const up = at("jomoo_sq9650_ble", {}, { "binary_sensor.盖板": "on" });
  up.card._command("lid");
  assert.match(name(up, 0), /翻盖关/);
  const blind = at("smart_bidet");
  blind.card._command("lid");
  blind.card._command("lid");
  assert.match(name(blind, 0), /翻盖/);
  assert.match(name(blind, 1), /合盖/);
});

test("what runs: a program, an action, a flush; nothing without show_presence", () => {
  const of = (p, values, config = SEEN) => model(brand(p, values), config).state;
  const lady = { "binary_sensor.running": ["on", { program: "lady" }] };
  assert.equal(of("viclean", lady), "lady");
  assert.equal(of("viclean", lady, {}), "ready");
  assert.equal(of("smart_bidet", { "sensor.工作状态": "烘干" }), "dryer");
  assert.equal(of("smart_bidet", { "sensor.工作状态": "烘干" }, {}), "ready");
  assert.equal(of("jomoo_sq9650_ble", { "binary_sensor.冲水": "on" }), "flush");
  assert.equal(of("jomoo_sq9650_ble", { "binary_sensor.冲水": "on" }, {}), "ready");
  assert.equal(of("jomoo_sq9650_ble", { "binary_sensor.故障": "on" }), "error");
  assert.equal(of("alpha_bidet_infrared", Object.fromEntries(Object.keys(BRANDS.alpha_bidet_infrared).map((k) => [k, "unavailable"]))), "offline");
});

test("a toilet that tells nothing back shows what was pressed, only with show_presence", () => {
  const seen = at("toto_washlet", SEEN);
  seen.card._command("shower");
  assert.match(html(seen.card), /lvl-shower/);
  seen.card._command("stop");
  assert.match(html(seen.card), /lvl-free/);
  const quiet = at("toto_washlet");
  quiet.card._command("shower");
  assert.match(html(quiet.card), /lvl-ready/);
});

test("other brands draw in every language, with only what they have", () => {
  for (const p of PLATFORMS)
    for (const language of Object.keys(tl.TL_I18N)) {
      const out = html(at(p, { ...SEEN, language, more: "open", night_light: "open" }).card);
      assert.doesNotMatch(out, /undefined|NaN|\[object|\{\w+\}|Invalid/, `${p} ${language}`);
      if (p !== "axent_toilet") assert.ok(!out.includes('class="mut note"'), p);
    }
});

test("a toilet that keeps its settings unknown until the first one can still be set", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const hass = makeHass(brand("toto_washlet"));
  const card = make("toilet-card", {}, hass);
  assert.doesNotMatch(html(card), /data-role="pressure" data-by="1"[^>]*disabled/);
  card._step("pressure", 1);
  card._send("pressure");
  assert.equal(hass.calls[0][2].option, "1");
});

test("a scale of two steps is not an on / off button", () => {
  const card = make("toilet-card", { more: "open" }, makeHass(brand("smart_toilet_ble", { "number.seat_temp": ["2", { min: 1, max: 2, step: 1 }] })));
  assert.doesNotMatch(html(card), /role="switch"[^>]*data-role="seat"/);
  assert.match(html(card), /2 of 2/);
});

test("figures with holes are words: only real options are sent", () => {
  const st = { entity_id: "select.x", state: "30", attributes: { options: ["off", "30", "60"] } };
  assert.equal(tl.tlLevel(st, tl.ilGone).max, 2);
  assert.equal(tl.tlSetting(st, 2)[2].option, "60");
  const zero = { entity_id: "select.x", state: "1", attributes: { options: ["0", "1", "2"] } };
  assert.equal(tl.tlSetting(zero, 0)[2].option, "0");
});

test("the button pressed is the one that lights up: small flush, not flush", () => {
  const card = make("toilet-card", {}, makeHass(brand("axent_toilet")));
  card._command("flush_small");
  assert.match(html(card), /data-cmd="flush_small"[^>]*aria-pressed="true"/);
  assert.match(html(card), /data-cmd="flush"[^>]*aria-pressed="false"/);
  assert.equal(card._items.state, "flush");
});

test("a setting refused goes back to what the toilet says", async () => {
  const hass = makeHass();
  hass.callService = () => Promise.reject(new Error("no answer"));
  const card = make("toilet-card", {}, hass);
  const before = card._items.now("pressure");
  card._step("pressure", -1);
  assert.equal(card._items.now("pressure"), before - 1);
  card._send("pressure");
  await new Promise((r) => setImmediate(r));
  assert.equal(card._items.now("pressure"), before);
});

test("the header says the word of a list, not its rank", () => {
  const card = make("toilet-card", SEEN, makeHass(brand("smart_bidet", { "sensor.工作状态": "烘干" })));
  assert.match(html(card), /40 ℃/);
  assert.doesNotMatch(html(card).split("</svg>").at(-1).split("acts")[0], /Dryer temperature 1</);
});
