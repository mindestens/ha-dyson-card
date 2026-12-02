# HA Dyson Card

<p align="center">
  <img src=".github/images/ha-dyson-card-icon.png" alt="HA Dyson Card" width="180">
</p>

[![Release](https://img.shields.io/github/v/release/mindestens/ha-dyson-card?style=for-the-badge)](https://github.com/mindestens/ha-dyson-card/releases)
[![Downloads](https://img.shields.io/github/downloads/mindestens/ha-dyson-card/total?style=for-the-badge)](https://github.com/mindestens/ha-dyson-card/releases)
[![License](https://img.shields.io/badge/license-Apache--2.0-green.svg?style=for-the-badge)](https://github.com/mindestens/ha-dyson-card/blob/main/LICENSE)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.8.0-blue.svg?style=for-the-badge&logo=home-assistant)](https://www.home-assistant.io/)
[![HACS](https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=for-the-badge)](https://www.hacs.xyz/docs/use/repositories/dashboard/)
[![Validate](https://img.shields.io/github/actions/workflow/status/mindestens/ha-dyson-card/validate.yaml?branch=main&style=for-the-badge&label=validate)](https://github.com/mindestens/ha-dyson-card/actions/workflows/validate.yaml)
[![Requires hass_dyson](https://img.shields.io/badge/Requires-hass__dyson-00A3E0.svg?style=for-the-badge)](https://github.com/cmgrayb/hass-dyson)
[![Made with AI](https://img.shields.io/badge/Made%20with-AI-lightgrey?style=for-the-badge)](https://github.com/mefengl/made-by-ai)

A sleek Lovelace dashboard card for Dyson fans exposed through [`hass_dyson`](https://github.com/cmgrayb/hass-dyson).

I built this because I dislike having to open the Dyson app just to make the fan face a certain direction. This card brings that daily control flow into Home Assistant, next to the rest of the dashboard.

This is a frontend card only. It does not replace the Dyson integration; it uses the fan, climate, switch, select, number, and sensor entities already exposed in Home Assistant.

## Screenshots

<p align="center">
  <img src=".github/images/ha-dyson-card-preview-2026-07-17.png" alt="HA Dyson Card current UI preview" width="390">
</p>

## What's New in 0.1.6

- Works in any Home Assistant language: entities are found by their `hass_dyson` translation key, and sensor values are shown the way Home Assistant formats them (for example "Gut", "7 µg/m³").
- Choose which values the card shows (`sensors`, also in the card editor).
- Filter life is a coloured chip next to the air-quality values (green, amber at 20% or less, red at 0%).
- Air-quality chips share one row; the details panel no longer overflows the card.
- Tap a sensor badge or chip to open its Home Assistant History (previous 24 hours).
- More reliable direction dragging and saved-direction recall, with a live angle readout while dragging.
- Clear "Dyson unavailable" state.
- Saved directions are restored from Home Assistant user data again when the browser storage is empty.
- Regression test suite, run in CI.

See [CHANGELOG.md](CHANGELOG.md) for details.

## Why This Card?

The default Home Assistant entity cards can control a Dyson device, but the experience is scattered across many entities.

HA Dyson Card pulls the useful pieces into one mobile-friendly control surface: direction aiming, sweep presets, airflow speed, power, auto/night mode, heat controls, filter life, and air-quality readings.

The goal is to make the Dyson feel like a polished Home Assistant appliance control instead of a collection of separate toggles and sensors.

## Highlights

- Fully functional Dyson control surface for the main things you would normally open the Dyson app to do
- Save preset directions with a name and icon, then tap once to aim the fan back there
- Mobile-first layout with direction, sweep, airflow, timer, sensor, filter, heat, and mode controls in one card

## Features

### Controls

- Direction wheel with drag-to-aim control and a live angle readout while dragging
- Sweep dial presets for direct, 45°, 90°, 180°, and wide sweep
- Direction presets with custom name and MDI icon; tapping one keeps the current sweep width and oscillation state
- Vertical airflow speed control with power button
- Auto mode, night mode, airflow direction, and sleep timer controls
- Heat, fan-only, and target temperature controls when a climate entity exists
- Optional left or right placement for the airflow speed control

### Live Information

- Compact badges for temperature and humidity; an AQI badge while the air-quality details are collapsed
- Air-quality details for AQI, PM2.5, PM10, VOC, NO2 and filter life, in one row of coloured chips
- Choose which values are shown with the `sensors` option or in the card editor
- Values use Home Assistant's own formatting, so states are translated and numbers and units follow your locale
- Tap any sensor badge or detail chip to open its Home Assistant History view (previous 24 hours)
- Hovering a badge shows what its value is (for example "Temperature: 21.5 °C")
- Entities of the same device are found by their `hass_dyson` translation key, independent of the UI language and entity names; name hints are only a fallback
- Clear "Dyson unavailable" state with disabled controls while the fan entity is unavailable
- Home Assistant theme-aware light and dark styling

### Direction Presets

Direction presets are for repeatable aiming positions such as `Bed`, `Desk`, or `Door`.

Each preset stores:

- name
- MDI icon
- center direction

Presets are stored in browser `localStorage` under a key scoped to the fan entity:

```text
ha-dyson-card:direction-presets:<fan entity>
```

When available, the card also mirrors presets into Home Assistant frontend user data for the current Home Assistant user (key `direction-presets:<fan entity>`). This allows presets to be restored after browser storage loss and reused on other devices or browsers signed in as the same user. The newer copy wins.

Tapping a saved direction reads the fan's current settings, keeps the selected sweep width and oscillation state, and waits in the background until the fan reports the new angle. Saved directions do nothing while the fan is off.

Direction presets are user-scoped and can differ across Home Assistant users. They are not global/shared presets across all users by default.

## Requirements

- Home Assistant 2024.8.0 or newer
- [`hass_dyson`](https://github.com/cmgrayb/hass-dyson) installed and configured
- A Dyson `fan.` entity from `hass_dyson`
- Related Dyson entities attached to the same Home Assistant device for the best experience

## HACS Install

Install it from the default HACS catalog:

1. HACS -> `Dashboard`
2. Search for `HA Dyson Card`
3. Install `HA Dyson Card`
4. Refresh or reopen Home Assistant so the dashboard resource is loaded

HACS installs dashboard cards under `www/community/` and serves them through `/hacsfiles/`.

## Quick Start

Add the card to a dashboard:

```yaml
type: custom:ha-dyson-card
entity: fan.my_dyson
```

Optional configuration:

```yaml
type: custom:ha-dyson-card
entity: fan.my_dyson
title: Bedroom Dyson
airflow_control_side: right
```

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `entity` | string | required | Dyson `fan.` entity from `hass_dyson`. |
| `title` | string | empty | Optional card title. Empty titles do not render a header. |
| `airflow_control_side` | `right` or `left` | `right` | Places the vertical airflow speed control on the right or left side. |
| `language` | string | auto | Optional UI language override (for example `de` or `en`). If omitted, the card follows the Home Assistant/frontend locale. |
| `hide_unsupported` | boolean | `false` | Hides controls and info chips that are unavailable on the selected device instead of showing them as disabled/empty. |
| `hide_empty_sensors` | boolean | `false` | Hides sensor badges with empty values (`unknown`, `unavailable`, or missing values). |
| `sensors` | list | all | Values to show: `aqi`, `pm25`, `pm10`, `voc`, `no2`, `filter`, `temperature`, `humidity` (only those the device provides). No selection shows all. Also selectable in the card editor. |
| `sensor_more_button_threshold` | number | `4` | Shows the More/Less sensor toggle only when the visible sensor item count is greater than this value. |
| `sensor_detail_layout` | `inline` or `panel` | `panel` | Forces where sensor details are rendered: inline in the top strip or in the details panel. |
| `show_debug` | boolean | `false` | Shows an expandable in-card debug panel with live entity and preset sync diagnostics. |

Example with both cleanup options and a value selection:

```yaml
type: custom:ha-dyson-card
entity: fan.purifier_cool_wohnung
title: Purifier Wohnung
airflow_control_side: right
language: de
hide_unsupported: true
hide_empty_sensors: true
sensors:
  - aqi
  - pm25
  - pm10
  - filter
sensor_more_button_threshold: 5
sensor_detail_layout: panel
```

## Debug Panel

The debug output is rendered inside the card (not in browser developer tools).

It focuses on relevant runtime data, especially direction preset sync source, last sync time, and persistence status.

Enable it via YAML:

```yaml
type: custom:ha-dyson-card
entity: fan.my_dyson
show_debug: true
```

When enabled, the card shows a `Live Dyson Debug` section at the bottom.

## Control Mapping

| Control | Entity or service |
| --- | --- |
| Power | `fan.turn_on`, `fan.turn_off` |
| Auto | `fan.set_preset_mode` |
| Night | same-device night mode `switch.` |
| Airflow direction | `fan.set_direction` |
| Airflow speed | `fan.set_percentage` |
| Sleep timer | `hass_dyson.set_sleep_timer` |
| Direction wheel | `hass_dyson.set_oscillation_angles` or oscillation number entities |
| Sweep dial | oscillation select entity or angle services |
| Heat / Fan only | `climate.set_hvac_mode` |
| Target temperature | `climate.set_temperature` |

## Sensors

The badge row shows the values most useful at a glance:

| Badge | Meaning |
| --- | --- |
| Temperature | Ambient temperature reported by the Dyson device. |
| Humidity | Ambient relative humidity. |
| AQI | Air quality category (or index). Shown as a badge only while the air-quality details are collapsed behind `More`; otherwise AQI is in the details. |

The air-quality details show these values when matching sensors exist:

| Detail | Meaning |
| --- | --- |
| AQI | Air quality category (for example Good/Gut) or index. Higher values or worse categories mean poorer air quality. |
| PM2.5 | Fine particulate matter around 2.5 microns. |
| PM10 | Larger particulate matter around 10 microns. |
| VOC | Volatile Organic Compounds from sources like cooking, cleaning products, smoke, or materials. |
| NO2 | Nitrogen dioxide, commonly associated with combustion sources. |
| Filter | Remaining HEPA/carbon filter life (the lower of both): green above 20%, amber at 20% or less, red at 0%. |

The chips share one row; more values than fit (about 60px per chip) wrap into a second row. Chip colours are computed from the raw sensor state, so translated or localized values (for example "1.234 µg/m³") do not change the colour.

Use `sensors` (or "Shown values" in the card editor) to pick which values appear. Values the device does not provide are never shown.

Tapping a badge or a detail chip opens the Home Assistant History view for that sensor, starting 24 hours back. The filter chip opens the filter with the lower remaining percentage.

## Model Compatibility

The card adapts to the entities exposed by `hass_dyson`; it is not hard-coded to one Dyson model.

- Purifier-only models can use fan, speed, direction, sweep, sensor, filter, auto, and night controls when those entities exist.
- Heater models can also show heat, fan-only, and target temperature controls when a climate entity exists.
- Models without reverse airflow, heat, sleep timer, or specific air-quality sensors will have those controls hidden or disabled.

## Manual Install

Download `ha-dyson-card.js` and place it in:

```text
config/www/community/ha-dyson-card/ha-dyson-card.js
```

Then add this dashboard resource:

```text
/local/community/ha-dyson-card/ha-dyson-card.js
```

Resource type:

```text
JavaScript module
```

## Troubleshooting

### The card does not appear in the card picker

Refresh or reopen Home Assistant after installing the dashboard resource. If it still does not appear, use a Manual card with `type: custom:ha-dyson-card`.

### HACS installed it, but the browser still shows an old version

Hard refresh the Home Assistant frontend. If you manually edited the file under `www/community`, remove the generated `.gz` copy so Home Assistant serves the updated JavaScript.

### Controls are missing

Check that the missing feature is exposed by `hass_dyson` as an entity or supported fan/climate feature. The card hides or disables controls that cannot be safely mapped.

### Direction or sweep behaves differently than expected

Dyson models and `hass_dyson` entity sets vary. The card prefers same-device oscillation select/number entities when available and falls back to `hass_dyson.set_oscillation_angles` for angle commands.

### Direction presets disappeared after a restart

Save or rename one direction preset, then reload Home Assistant and open the dashboard from a second browser/device using the same Home Assistant user. If the preset appears there, frontend user-data mirroring is active. If not, check browser storage restrictions and whether your Home Assistant frontend session can persist user data.

## Development

Run the syntax check and the regression tests locally (Node 24 or newer):

```bash
node --check ha-dyson-card.js
node tests/regressions.mjs
```

The tests run the card in a sandbox with a stubbed Home Assistant (registry, states, user data) and cover entity discovery, value formatting, chips and badges, history links, preset storage and recall, dragging and the unavailable state.

The GitHub workflow runs:

- HACS plugin validation
- JavaScript syntax validation on Node 24
- The regression tests

## Credits

- Built for [`hass_dyson`](https://github.com/cmgrayb/hass-dyson)
- Distributed as a HACS Dashboard/plugin repository

## Disclaimer

This project was built with Codex, with me serving as project manager and overseeing the direction, review, and iteration process throughout.

## License

Apache-2.0
