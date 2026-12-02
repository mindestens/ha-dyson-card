import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../ha-dyson-card.js", import.meta.url), "utf8");
const registry = new Map();
const localValues = new Map();
const animationFrames = [];
const localStorage = {
  getItem(key) {
    return localValues.has(key) ? localValues.get(key) : null;
  },
  setItem(key, value) {
    localValues.set(key, String(value));
  },
  removeItem(key) {
    localValues.delete(key);
  },
  clear() {
    localValues.clear();
  },
};
const context = {
  console: { ...console, info() {} },
  HTMLElement: class HTMLElement {
    attachShadow() {
      return {};
    }
  },
  customElements: {
    define(name, klass) {
      registry.set(name, klass);
    },
    get(name) {
      return registry.get(name);
    },
  },
  window: { localStorage, setTimeout, clearTimeout },
  navigator: { language: "en-US" },
  requestAnimationFrame(callback) {
    animationFrames.push(callback);
  },
  URLSearchParams,
};

vm.createContext(context);
vm.runInContext(source, context, { filename: "ha-dyson-card.js" });

const Card = context.customElements.get("ha-dyson-card");
assert.equal(typeof Card, "function", "card custom element should be registered");

// Shadow root stand-in: keeps the rendered HTML and finds nothing to bind to.
function htmlRoot(overrides = {}) {
  return {
    html: "",
    renders: 0,
    activeElement: null,
    set innerHTML(value) {
      this.html = value;
      this.renders += 1;
    },
    get innerHTML() {
      return this.html;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    ...overrides,
  };
}

// --- Config defaults and option names stay as they are -------------------------------------

{
  const card = new Card();
  card.setConfig({ entity: "fan.defaults" });
  assert.equal(card._config.airflow_control_side, "right");
  assert.equal(card._config.sensor_detail_layout, "panel");
  assert.equal(card._config.hide_unsupported, false);
  assert.equal(card._config.hide_empty_sensors, false);
  assert.equal(card._config.sensor_more_button_threshold, 4);
  assert.equal(Card.getStubConfig().airflow_control_side, "right");
  assert.equal(Card.getStubConfig().sensor_detail_layout, "panel");
}

// --- iOS: card height is locked across the DOM swap (upstream 0.3.4) ---------------------

{
  const card = new Card();
  card._config = {};
  card.offsetHeight = 607;
  card.style = { minHeight: "" };
  let heightDuringSwap;
  card.shadowRoot = htmlRoot();
  Object.defineProperty(card.shadowRoot, "innerHTML", {
    set() {
      heightDuringSwap = card.style.minHeight;
    },
  });
  animationFrames.length = 0;
  card._render();
  assert.equal(heightDuringSwap, "607px", "card height stays locked across the DOM swap");
  assert.equal(card.style.minHeight, "607px");
  assert.equal(animationFrames.length, 1);
  animationFrames.shift()();
  assert.equal(card.style.minHeight, "", "height lock is released on the next frame");
  assert.match(source, /:host\s*\{\s*display:\s*flow-root;/, "the host contains the card's bottom margin");
}

// --- Registry lookup by translation key and HA formatted values (our 0.1.5) ------------------

const registryData = {
  devices: [{ id: "dyson-1", name: "Wohnzimmer Dyson" }],
  entities: [
    { entity_id: "fan.wohnzimmer", device_id: "dyson-1", platform: "hass_dyson" },
    { entity_id: "sensor.wohnzimmer_temperatur", device_id: "dyson-1", platform: "hass_dyson", translation_key: "temperature" },
    { entity_id: "sensor.wohnzimmer_luftfeuchtigkeit", device_id: "dyson-1", platform: "hass_dyson", translation_key: "humidity" },
    { entity_id: "sensor.wohnzimmer_luftqualitaet", device_id: "dyson-1", platform: "hass_dyson", translation_key: "aqi_category" },
    { entity_id: "sensor.wohnzimmer_feinstaub_2_5", device_id: "dyson-1", platform: "hass_dyson", translation_key: "pm25" },
    { entity_id: "sensor.wohnzimmer_hepa_filter_lebensdauer", device_id: "dyson-1", platform: "hass_dyson", translation_key: "hepa_filter_life" },
    { entity_id: "sensor.wohnzimmer_kohlefilter_lebensdauer", device_id: "dyson-1", platform: "hass_dyson", translation_key: "carbon_filter_life" },
    { entity_id: "switch.wohnzimmer_nachtmodus", device_id: "dyson-1", platform: "hass_dyson", translation_key: "night_mode" },
    { entity_id: "select.wohnzimmer_schwenkung", device_id: "dyson-1", platform: "hass_dyson", translation_key: "oscillation_mode" },
    { entity_id: "number.wohnzimmer_unterer_winkel", device_id: "dyson-1", platform: "hass_dyson", translation_key: "oscillation_low_angle" },
    { entity_id: "number.wohnzimmer_oberer_winkel", device_id: "dyson-1", platform: "hass_dyson", translation_key: "oscillation_high_angle" },
    { entity_id: "number.wohnzimmer_schwenkwinkel", device_id: "dyson-1", platform: "hass_dyson", translation_key: "oscillation_angle_span" },
    { entity_id: "number.wohnzimmer_schlaftimer", device_id: "dyson-1", platform: "hass_dyson", translation_key: "sleep_timer" },
    { entity_id: "sensor.wohnzimmer_alt_temperatur", device_id: "dyson-1", platform: "hass_dyson", translation_key: "temperature", disabled_by: "user" },
  ],
};

function sensorCard({ fanState = "on", hepa = "35", carbon = "80", layout = "panel" } = {}) {
  const card = new Card();
  card._config = { entity: "fan.wohnzimmer", sensor_detail_layout: layout, sensor_more_button_threshold: 4 };
  card._hass = {
    states: {
      "fan.wohnzimmer": {
        state: fanState,
        attributes: { angle_low: 100, angle_high: 190, oscillation_enabled: true, percentage: 40, supported_features: 1 },
      },
      "sensor.wohnzimmer_temperatur": { state: "21.5", attributes: { unit_of_measurement: "°C", friendly_name: "Temperatur" } },
      "sensor.wohnzimmer_luftfeuchtigkeit": { state: "45", attributes: { unit_of_measurement: "%" } },
      "sensor.wohnzimmer_luftqualitaet": { state: "good", attributes: {} },
      "sensor.wohnzimmer_feinstaub_2_5": { state: "12", attributes: { unit_of_measurement: "µg/m³" } },
      "sensor.wohnzimmer_hepa_filter_lebensdauer": { state: hepa, attributes: { unit_of_measurement: "%" } },
      "sensor.wohnzimmer_kohlefilter_lebensdauer": { state: carbon, attributes: { unit_of_measurement: "%" } },
    },
    formatEntityState: (stateObj) => (stateObj.state === "good" ? "Gut" : `${stateObj.state.replace(".", ",")} ${stateObj.attributes?.unit_of_measurement || ""}`.trim()),
  };
  card._derived = card._deriveFromRegistry(registryData);
  return card;
}

{
  const card = sensorCard();
  const derived = card._derived;
  assert.equal(derived.deviceId, "dyson-1");
  assert.equal(derived.temperatureEntity, "sensor.wohnzimmer_temperatur", "disabled duplicates are ignored");
  assert.equal(derived.humidityEntity, "sensor.wohnzimmer_luftfeuchtigkeit");
  assert.equal(derived.airQualityEntity, "sensor.wohnzimmer_luftqualitaet");
  assert.equal(derived.hepaFilterEntity, "sensor.wohnzimmer_hepa_filter_lebensdauer");
  assert.equal(derived.carbonFilterEntity, "sensor.wohnzimmer_kohlefilter_lebensdauer");
  assert.equal(derived.nightModeEntity, "switch.wohnzimmer_nachtmodus");
  assert.equal(derived.oscillationSelectEntity, "select.wohnzimmer_schwenkung");
  assert.equal(derived.oscillationLowEntity, "number.wohnzimmer_unterer_winkel");
  assert.equal(derived.oscillationHighEntity, "number.wohnzimmer_oberer_winkel");
  assert.equal(derived.oscillationSpanEntity, "number.wohnzimmer_schwenkwinkel");
  assert.equal(derived.sleepTimerEntity, "number.wohnzimmer_schlaftimer");
  const pm = card._sensorDetailItem("PM2.5", ["pm25"], "sensor", ["pm25"]);
  assert.equal(pm.value, "12 µg/m³", "detail values use hass.formatEntityState");
  assert.equal(pm.raw, "12", "tones are computed from the raw state");
  const aqi = card._sensorDetailItem("AQI", ["aqi"], "sensor", ["aqi_category", "aqi"]);
  assert.equal(aqi.value, "Gut");
  assert.equal(card._sensorDetailTone(aqi.label, aqi.raw), "good");
}

// --- Sensor history links (upstream 0.3.3), AQI badge kept --------------------------------------

{
  const card = sensorCard();
  const historyUrl = new URL(card._historyPath("sensor.wohnzimmer_feinstaub_2_5"), "http://homeassistant.local");
  assert.equal(historyUrl.pathname, "/history", "sensor history links use Home Assistant's native History view");
  assert.equal(historyUrl.searchParams.get("entity_id"), "sensor.wohnzimmer_feinstaub_2_5");
  assert.equal(historyUrl.searchParams.get("back"), "1");
  const historyStart = Date.parse(historyUrl.searchParams.get("start_date"));
  assert.ok(Number.isFinite(historyStart), "history links include a valid start date");
  assert.ok(Date.now() - historyStart >= 23 * 3600 * 1000 && Date.now() - historyStart <= 25 * 3600 * 1000, "history starts about 24 hours back");
  assert.equal(card._historyPath(""), "/history");

  const chips = card._renderInlineSensorDetails([
    { label: "PM2.5", value: "12 µg/m³", raw: "12", entityId: "sensor.wohnzimmer_feinstaub_2_5" },
  ]);
  assert.match(chips, /<a class="sensor-detail-chip history-link good" href="\/history\?entity_id=sensor\.wohnzimmer_feinstaub_2_5&amp;back=1&amp;start_date=/);
  assert.match(chips, /aria-label="Open history: PM2\.5"/);

  const badge = card._renderSensorHistoryBadge("sensor-temp", "Temperature", "sensor.wohnzimmer_temperatur", "21");
  assert.match(badge, /^<a class="sensor-temp history-link" href="\/history\?entity_id=sensor\.wohnzimmer_temperatur&amp;back=1/);
  assert.match(card._renderSensorHistoryBadge("sensor-temp", "Temperature", "", "—"), /^<span class="sensor-temp">—<\/span>$/, "no entity, no link");

  assert.equal(card._filterHistoryEntity(), "sensor.wohnzimmer_hepa_filter_lebensdauer", "filter history follows the filter with the lower remaining life");
  assert.equal(sensorCard({ hepa: "90", carbon: "10" })._filterHistoryEntity(), "sensor.wohnzimmer_kohlefilter_lebensdauer");

  card._config.language = "de";
  assert.match(card._renderSensorHistoryBadge("sensor-temp", card._t("temperature"), "sensor.x", "21"), /aria-label="Verlauf öffnen: Temperatur"/);

  assert.doesNotMatch(source, /hass-more-info|data-air-quality-history|_openEntityHistory/, "the PM more-info tap is replaced by history links");
}

// --- Full render: badges, filter colour, strip classes, idle dial --------------------------------

function renderCard(card) {
  card.shadowRoot = htmlRoot();
  card._render();
  return card.shadowRoot.html;
}

{
  const panelCard = sensorCard();
  panelCard._sensorDetailsOpen = true;
  const html = renderCard(panelCard);
  assert.match(html, /<a class="sensor-temp history-link" href="\/history\?entity_id=sensor\.wohnzimmer_temperatur&amp;/);
  assert.match(html, /<a class="sensor-humidity history-link" href="\/history\?entity_id=sensor\.wohnzimmer_luftfeuchtigkeit&amp;/);
  assert.doesNotMatch(html, /class="sensor-aqi/, "no duplicate AQI badge while the open panel already shows AQI");
  assert.match(html, /<a class="sensor-detail-item history-link compact good" href="\/history\?entity_id=sensor\.wohnzimmer_hepa_filter_lebensdauer&amp;[^>]*>\s*<span>Filter<\/span>\s*<strong>35 %<\/strong>/, "filter life is a chip in the panel and opens the history of the lowest filter");
  assert.doesNotMatch(html, /class="sensor-filter/, "no separate filter icon badge");
  assert.match(html, /<a class="sensor-detail-item history-link compact good" href="\/history\?entity_id=sensor\.wohnzimmer_feinstaub_2_5&amp;/, "panel details open history");
  assert.match(html, /class="wheel-sensor-strip sensor-layout-panel /);
  // An always-open panel takes its own full-width row instead of overflowing next to the badges
  const alwaysOpenCard = sensorCard();
  alwaysOpenCard._config.sensor_more_button_threshold = 20;
  alwaysOpenCard._sensorDetailsOpen = false;
  const alwaysOpenHtml = renderCard(alwaysOpenCard);
  assert.match(alwaysOpenHtml, /class="sensor-details-panel"/, "the panel is shown without a More button");
  assert.match(alwaysOpenHtml, /class="wheel-sensor-strip sensor-layout-panel expanded"/, "the strip wraps so the panel gets its own row");
  assert.match(html, /<span class="wheel-direction-value" aria-hidden="true" style="display:none;">145°<\/span>/, "the angle readout is hidden while not dragging");
  assert.doesNotMatch(html, /<circle class="wheel-spinner"/, "no spinner while idle");
  assert.doesNotMatch(html, /class="unavailable-banner"/);
  assert.match(html, /wheel-handle-hit \{[\s\S]*?width: 72px;[\s\S]*?height: 72px;/);

  // Details collapsed behind "More": the AQI badge is the only visible AQI, so it is shown and opens history
  const collapsedCard = sensorCard();
  collapsedCard._config.sensor_more_button_threshold = 1;
  collapsedCard._sensorDetailsOpen = false;
  const collapsedHtml = renderCard(collapsedCard);
  assert.match(collapsedHtml, /<a class="sensor-aqi good history-link" href="\/history\?entity_id=sensor\.wohnzimmer_luftqualitaet&amp;/, "the AQI badge shows and opens history while the details are collapsed");

  const filterChip = (hepa) => {
    const card = sensorCard({ hepa });
    card._sensorDetailsOpen = true;
    return renderCard(card).match(/<a class="sensor-detail-item history-link compact (\w+)" href="\/history\?entity_id=sensor\.wohnzimmer_hepa_filter_lebensdauer/)?.[1];
  };
  assert.equal(filterChip("21"), "good", "green above 20% filter life");
  assert.equal(filterChip("20"), "fair", "amber at 20% or less");
  assert.equal(filterChip("0"), "poor", "red at 0%");

  const inline = renderCard(sensorCard({ layout: "inline" }));
  assert.match(inline, /class="wheel-sensor-strip sensor-layout-inline /);
  assert.match(source, /\.wheel-sensor-strip:not\(\.expanded\):not\(\.sensor-layout-inline\) \{\s*flex-wrap: nowrap;/, "only the collapsed panel strip is a single scrolling row");
  assert.match(source, /justify-content: safe center;/);
}

// --- Unavailable state (upstream 0.2.0) ---------------------------------------------------------

{
  const card = sensorCard({ fanState: "unavailable" });
  let bound = false;
  card._bindControls = () => {
    bound = true;
  };
  const html = renderCard(card);
  assert.match(html, /<div class="card  unavailable">/);
  assert.match(html, /class="unavailable-banner" role="status"/);
  assert.match(html, /<strong>Dyson unavailable<\/strong>/);
  assert.match(html, /class="speed-power-button power-button [^"]*"[^>]*disabled>/, "power is disabled");
  assert.match(html, /<a class="sensor-temp history-link"/, "sensor values stay visible");
  assert.doesNotMatch(html, /still resolving/);
  assert.equal(bound, false, "no controls are bound while unavailable");

  const available = sensorCard();
  available._bindControls = () => {
    bound = true;
  };
  renderCard(available);
  assert.equal(bound, true);
}

// --- Dragging: no re-render under the finger, live readout, clean release (upstream 0.2.0) ------

{
  const card = new Card();
  card._config = {};
  card._derived = { deviceId: "dyson-1" };
  const listeners = {};
  let captured = false;
  const handleHit = {
    style: {},
    addEventListener(type, callback) {
      listeners[type] = callback;
    },
    setPointerCapture() {
      captured = true;
    },
    hasPointerCapture: () => captured,
    releasePointerCapture() {
      captured = false;
    },
  };
  const readout = { textContent: "", style: { display: "none" } };
  const wheel = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 320 }) };
  card.shadowRoot = htmlRoot({
    querySelector: (selector) => ({
      ".wheel-button": wheel,
      ".wheel-handle-hit": handleHit,
      ".wheel-direction-value": readout,
    })[selector] || null,
  });
  const commits = [];
  card._commitDirection = async (direction, width) => {
    commits.push({ direction, width });
  };
  card._bindWheel({ angle_low: 90, angle_high: 90, oscillation_enabled: false });

  const pointer = (clientX, clientY) => {
    const event = { clientX, clientY, pointerId: 1, prevented: false, stopped: false };
    event.preventDefault = () => {
      event.prevented = true;
    };
    event.stopPropagation = () => {
      event.stopped = true;
    };
    return event;
  };

  const down = pointer(160 + 100, 160);
  listeners.pointerdown(down);
  assert.equal(card._draggingDial, true);
  assert.ok(down.prevented && down.stopped, "drag events do not reach a surrounding popup");
  assert.equal(readout.style.display, "", "readout is shown while dragging");
  assert.equal(readout.textContent, "85°");

  const move = pointer(160, 160 + 100);
  listeners.pointermove(move);
  assert.ok(move.stopped);
  assert.equal(readout.textContent, "175°", "readout follows the handle live");

  const rendersBefore = card.shadowRoot.renders;
  card._render();
  assert.equal(card.shadowRoot.renders, rendersBefore, "HA updates must not replace the DOM during a drag");
  assert.equal(card._renderPendingAfterDrag, true, "a suppressed render is replayed after release");

  await listeners.pointerup(pointer(160, 160 + 100));
  assert.equal(card._draggingDial, false);
  assert.equal(captured, false, "pointer capture is released");
  assert.deepEqual(commits, [{ direction: 175, width: 0 }]);
  assert.equal(card.shadowRoot.renders, rendersBefore + 1, "the card renders again after release");

  listeners.pointerdown(pointer(160, 60));
  listeners.lostpointercapture(pointer(160, 60));
  assert.equal(card._draggingDial, false, "losing pointer capture ends the drag");
  assert.equal(card._draftDirection, null);
  assert.equal(commits.length, 1, "an aborted drag sends nothing");
}

// --- Saved direction recall (upstream 0.2.0 - 0.3.2) -------------------------------------------

function movementCard({ lower = 100, upper = 100, oscillating = false, power = "on" } = {}) {
  const card = new Card();
  card._config = { entity: "fan.test" };
  card._derived = { deviceId: "test-device", oscillationCenterEntity: "number.test_center" };
  const fan = { state: power, attributes: { angle_low: lower, angle_high: upper, oscillation_enabled: oscillating, oscillating } };
  const calls = [];
  const delays = [];
  card._hass = {
    states: { "fan.test": fan },
    async callService(domain, service, data) {
      calls.push({ domain, service, data });
      if (domain === "hass_dyson") {
        fan.attributes.angle_low = data.lower_angle;
        fan.attributes.angle_high = data.upper_angle;
        fan.attributes.oscillation_enabled = true;
        fan.attributes.oscillating = true;
      } else if (domain === "fan") {
        fan.attributes.oscillation_enabled = data.oscillating;
        fan.attributes.oscillating = data.oscillating;
      } else throw new Error(`Unexpected service ${domain}.${service}`);
    },
  };
  card._render = () => {};
  card._setPendingDirection = () => {};
  card._settleDirectionCommand = () => {};
  card._directionDelay = async (milliseconds) => {
    delays.push(milliseconds);
  };
  return { card, fan, calls, delays };
}

for (const [span, oscillating] of [[0, false], [90, false], [90, true]]) {
  const { card, fan, calls, delays } = movementCard({ lower: 100 - span / 2, upper: 100 + span / 2, oscillating });
  await card._commitDirection(200, span, { preserveOscillation: true });
  assert.equal(fan.attributes.angle_low, 200 - span / 2);
  assert.equal(fan.attributes.angle_high, 200 + span / 2);
  assert.equal(fan.attributes.oscillation_enabled, oscillating, "recall keeps oscillation on or off");
  assert.equal(fan.state, "on", "preset recall never changes power");
  assert.equal(card._busy, false);
  assert.equal(calls[0].domain, "hass_dyson", "recall uses the stock angle service even when a center number exists");
  if (!oscillating) {
    assert.equal(calls[0].data.lower_angle, 200);
    assert.equal(calls[0].data.upper_angle, 200);
    assert.ok(delays.some((ms) => ms >= 1500), "a stationary fan gets time to move before it is stopped");
    assert.equal(calls.at(-1).data.oscillating, false);
  } else {
    assert.equal(calls.length, 1, "an active sweep stays active");
  }
}

{
  const off = movementCard({ power: "off" });
  await off.card._commitDirection(200, 0, { preserveOscillation: true });
  assert.equal(off.calls.length, 0, "a saved direction must not start a fan that is off");
}

{
  const autoStop = movementCard();
  const service = autoStop.card._hass.callService;
  autoStop.card._hass.callService = async (domain, name, data) => {
    await service(domain, name, data);
    if (domain === "hass_dyson" && data.lower_angle === data.upper_angle) {
      autoStop.fan.attributes.oscillation_enabled = false;
    }
  };
  await autoStop.card._commitDirection(200, 0, { preserveOscillation: true });
  assert.equal(autoStop.fan.attributes.angle_low, 200, "accept firmware that finishes a point move before reporting oscillation");
  assert.equal(autoStop.fan.attributes.oscillation_enabled, false);
}

{
  const failed = movementCard();
  failed.card._waitForDirectionState = async () => {
    throw new Error("confirmation failed");
  };
  await assert.rejects(failed.card._commitDirection(200, 0, { preserveOscillation: true }), /confirmation failed/);
  assert.equal(failed.calls.at(-1).data.oscillating, false, "temporary motion is stopped after a failed confirmation");
  assert.equal(failed.card._busy, false, "failed recalls release controls");
  assert.equal(failed.card._directionInFlight, false, "failed recalls release the direction serializer");
}

{
  const stale = movementCard();
  let polls = 0;
  stale.fan.attributes.oscillating = true;
  stale.card._directionDelay = async () => {
    polls += 1;
    stale.fan.attributes.angle_low = 200;
    stale.fan.attributes.angle_high = 200;
    stale.fan.attributes.oscillation_enabled = true;
  };
  await stale.card._waitForDirectionState("fan.test", 200, 200, true);
  assert.equal(polls, 1, "an optimistic oscillating flag alone does not confirm a command");
}

{
  const rounded = movementCard({ lower: 142, upper: 187, oscillating: true });
  await rounded.card._waitForDirectionState("fan.test", 143, 188, true);
}

{
  const timeout = movementCard();
  let clock = 0;
  context.Date = class extends Date {
    static now() {
      return clock;
    }
  };
  timeout.card._directionDelay = async (ms) => {
    clock += ms;
  };
  await assert.rejects(timeout.card._waitForDirectionState("fan.test", 200, 200, true), /did not confirm/);
  assert.equal(clock, 8000, "unconfirmed motion has a bounded timeout");
  context.Date = Date;
}

{
  const overlap = movementCard();
  let releaseMove;
  overlap.card._directionDelay = () => new Promise((resolve) => {
    releaseMove = resolve;
  });
  const moving = overlap.card._commitDirection(200, 0, { preserveOscillation: true });
  while (!releaseMove) await Promise.resolve();
  await overlap.card._commitDirection(250, 0, { preserveOscillation: true });
  assert.equal(overlap.calls.length, 1, "a second tap cannot interrupt an in-flight recall");
  assert.equal(overlap.card._busy, false, "direction confirmation does not lock unrelated controls");
  assert.equal(overlap.card._directionFeedback, true, "the tap is acknowledged with brief feedback");
  assert.equal(overlap.card._currentDirection(overlap.fan.attributes), 250, "queued target is shown immediately");
  await overlap.card._commitDirection(275, 0, { preserveOscillation: true });
  assert.equal(overlap.calls.length, 1, "additional taps do not overlap device commands");
  assert.equal(overlap.card._currentDirection(overlap.fan.attributes), 275, "the latest queued target replaces earlier taps");
  overlap.card._directionDelay = async () => {};
  releaseMove();
  await moving;
  assert.equal(overlap.fan.attributes.angle_low, 275, "latest direction is applied after the current move");
  assert.equal(overlap.calls.filter((call) => call.data.lower_angle === 250).length, 0, "superseded taps are dropped");
  overlap.card.disconnectedCallback();
  assert.equal(overlap.card._directionFeedback, false);
}

// Tapping a saved direction reads live settings and keeps the selected sweep.
async function clickSavedDirection(card, renderedAttributes = {}) {
  let callback;
  card._directionPresets = () => [{ id: "saved", name: "Saved direction", icon: "mdi:bed", direction: 200 }];
  card._bindWheel = () => {};
  card.shadowRoot = htmlRoot({
    querySelectorAll: (selector) => (selector === "[data-preset-apply]"
      ? [{ dataset: { presetApply: "saved" }, addEventListener: (_event, handler) => {
        callback = handler;
      } }]
      : []),
  });
  card._bindControls(renderedAttributes, "On");
  await callback();
}

{
  const click = movementCard({ lower: 55, upper: 145, oscillating: true });
  await clickSavedDirection(click.card, { angle_low: 100, angle_high: 100 });
  assert.equal(click.fan.attributes.angle_high - click.fan.attributes.angle_low, 90, "button reads current settings, not attributes captured at render");
  assert.equal(click.fan.attributes.angle_low + 45, 200);
}

for (const oscillating of [true, false]) {
  const selected = movementCard({ lower: 100, upper: 100, oscillating });
  selected.card._derived.oscillationSelectEntity = "select.test_sweep";
  selected.card._hass.states["select.test_sweep"] = { state: "45°", attributes: {} };
  await clickSavedDirection(selected.card);
  assert.equal(selected.fan.attributes.angle_high - selected.fan.attributes.angle_low, 45,
    "saved direction preserves the selected sweep when fan endpoints report zero width");
  assert.equal(selected.fan.attributes.oscillation_enabled, oscillating,
    "preserving the configured sweep must not toggle oscillation");
}

{
  const customSweep = movementCard({ lower: 55, upper: 145, oscillating: true });
  customSweep.card._derived.oscillationSelectEntity = "select.test_sweep";
  customSweep.card._hass.states["select.test_sweep"] = { state: "Custom", attributes: {} };
  await clickSavedDirection(customSweep.card);
  assert.equal(customSweep.fan.attributes.angle_high - customSweep.fan.attributes.angle_low, 90,
    "a custom sweep falls back to its configured endpoints");
}

for (const width of [0, 90]) {
  const recentSweep = movementCard({ lower: 100, upper: 100, oscillating: width !== 0 });
  recentSweep.card._derived.oscillationSelectEntity = "select.test_sweep";
  recentSweep.card._hass.states["select.test_sweep"] = { state: "45°", attributes: {} };
  recentSweep.card._optimisticWidth = width;
  recentSweep.card._optimisticSince = Date.now();
  await clickSavedDirection(recentSweep.card);
  assert.equal(recentSweep.fan.attributes.angle_high - recentSweep.fan.attributes.angle_low, width,
    "a just-selected sweep takes precedence while HA still reports the previous selection");
}

// --- Our preset storage stays as it is: localStorage + HA frontend user data -------------------
// The ported recall logic only reads presets through _directionPresets(); storage is ours (0.1.4).

function storageCard(entity, userValue) {
  const card = new Card();
  card._config = { entity };
  const writes = [];
  card._hass = {
    async callWS(message) {
      // Home Assistant answers frontend/get_user_data with { value }.
      if (message.type === "frontend/get_user_data") return { value: userValue };
      if (message.type === "frontend/set_user_data") {
        writes.push(message.value);
        return null;
      }
      throw new Error(`Unexpected message type: ${message.type}`);
    },
  };
  return { card, writes };
}

{
  const { card, writes } = storageCard("fan.local_only", null);
  localStorage.setItem(card._presetStorageKey(), JSON.stringify({
    version: 1,
    updated_at: 2000,
    presets: [{ id: "bed", name: "Bed", icon: "mdi:bed", direction: 42 }],
  }));
  await card._hydrateDirectionPresets(true);
  assert.deepEqual(JSON.parse(JSON.stringify(card._directionPresets())), [{ id: "bed", name: "Bed", icon: "mdi:bed", direction: 40 }], "local presets load and snap to 5 degrees");
  assert.equal(writes.at(-1).presets[0].name, "Bed", "local presets are mirrored to HA user data");
  assert.equal(writes.at(-1).version, 1);
}

{
  const { card, writes } = storageCard("fan.save", null);
  card._presetHydratedEntity = "fan.save";
  card._addDirectionPreset("Sofa", "sofa", 181);
  assert.equal(JSON.parse(localStorage.getItem(card._presetStorageKey())).presets[0].icon, "mdi:sofa", "saving writes localStorage immediately");
  await Promise.resolve();
  assert.equal(writes.length, 1, "saving also writes HA user data");
  assert.equal(writes[0].presets[0].direction, 180);
  assert.equal(card._presetUserDataKey(), "direction-presets:fan.save");
}

{
  // Browser storage lost (new device, cleared cache): presets come back from HA user data
  const { card, writes } = storageCard("fan.recover", {
    version: 1,
    updated_at: 3000,
    presets: [{ id: "desk", name: "Desk", icon: "mdi:desk", direction: 90 }],
  });
  localStorage.removeItem(card._presetStorageKey());
  await card._hydrateDirectionPresets(true);
  assert.deepEqual(JSON.parse(JSON.stringify(card._directionPresets())), [{ id: "desk", name: "Desk", icon: "mdi:desk", direction: 90 }], "presets are restored from HA user data");
  assert.equal(writes.at(-1).presets[0].name, "Desk", "the HA copy is kept, not overwritten with an empty list");
  assert.equal(JSON.parse(localStorage.getItem(card._presetStorageKey())).presets[0].name, "Desk", "browser storage is refilled from HA");
}

{
  // `sensors` chooses which values are shown; no selection shows everything the device provides
  const defaultCard = new Card();
  defaultCard.setConfig({ entity: "fan.default" });
  assert.equal(defaultCard._config.sensors, null, "no selection = all values");

  const parsed = new Card();
  parsed.setConfig({ entity: "fan.x", sensors: "pm25, filter,unknown" });
  assert.deepEqual(Array.from(parsed._config.sensors), ["pm25", "filter"], "comma lists are accepted and unknown keys dropped");

  const selected = sensorCard();
  selected._config.sensors = ["pm25", "filter"];
  selected._sensorDetailsOpen = true;
  const selectedHtml = renderCard(selected);
  assert.match(selectedHtml, /<span>PM2\.5<\/span>/);
  assert.match(selectedHtml, /<span>Filter<\/span>/);
  assert.doesNotMatch(selectedHtml, /<span>AQI<\/span>|class="sensor-aqi/, "AQI is hidden when not selected");
  assert.doesNotMatch(selectedHtml, /class="sensor-temp|class="sensor-humidity/, "temperature and humidity badges are hidden when not selected");

  const noFilter = sensorCard();
  noFilter._config.sensors = ["aqi", "pm25", "pm10", "temperature", "humidity"];
  noFilter._sensorDetailsOpen = true;
  assert.doesNotMatch(renderCard(noFilter), /<span>Filter<\/span>/, "the filter chip can be switched off");
}

assert.match(source, /\.sensor-details-grid\.compact \{[\s\S]*?grid-template-columns: repeat\(auto-fit, minmax\(60px, 1fr\)\);/, "panel chips share one row");
assert.doesNotMatch(source, /\.sensor-detail-item\.compact \{\s*width: 74px;/, "no fixed chip width that forces a second row");

console.log("regressions passed");
