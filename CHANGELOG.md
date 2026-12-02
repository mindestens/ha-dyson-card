# Changelog

## Unreleased

No unreleased changes.

## 0.1.6 - 2026-12-02

Functional changes ported from upstream (thanhn062/ha-dyson-card 0.2.0 to 0.3.4); look, layout, defaults and preset storage stay as they were.

- Dragging the direction handle is more stable: Home Assistant updates no longer redraw the card under the finger and snap the handle back, the drag no longer scrolls or closes a surrounding popup, and the invisible touch area of the handle is larger (72px).
- Show the current angle in the centre of the sweep dial while dragging.
- Saved directions read the current fan settings when tapped, keep the selected sweep width and leave oscillation on or off as it is. A stationary fan first travels to the saved angle and is then stopped again. A saved direction no longer does anything while the fan is off.
- Direction and sweep changes wait for the fan to report the new angles in the background (up to 8 seconds) and accept a one-degree rounding difference. The card is no longer dimmed and locked while waiting; the wheel spinner only flashes briefly as tap feedback. When several changes are made quickly, only the latest one is applied after the running one.
- Show a "Dyson unavailable" banner and disable all controls while the fan entity is unavailable.
- Tapping the temperature, humidity, AQI or filter badge, or any air-quality detail, opens the Home Assistant History view for that sensor for the previous 24 hours. The filter badge opens the filter with the lower remaining life. This replaces the more-info dialog that only PM2.5 and PM10 opened.
- Filter life is shown as a "Filter" chip next to the air-quality values instead of an icon-only badge: green above 20% remaining life, amber at 20% or less, red at 0%. It opens the history of the filter with the lower remaining life.
- New option `sensors` (also in the card editor) to choose which values are shown: AQI, PM2.5, PM10, VOC, NO2, filter, temperature, humidity. No selection shows all values the device provides.
- Hovering a sensor badge shows what its value is, for example "Temperature: 21.5 °C".
- With no More button the air-quality panel gets its own full-width row instead of overflowing next to the badges.
- Air-quality chips in the panel share one row evenly instead of using a fixed width, so four values fit in one line.
- Card editor: two help texts showed German text in English.
- The AQI badge next to the filter only shows while AQI is not already visible in the sensor details (inline chips or the open panel), so AQI is not shown twice and the sensor row does not overflow.
- Keep the card height steady while it redraws, so tapping a control no longer makes the dashboard jump toward the top on iOS.
- With `sensor_detail_layout: inline`, sensor badges and chips wrap onto further rows instead of being clipped in one scrolling row.
- Add a regression test suite (`node tests/regressions.mjs`) and run it in the validate workflow.
- Fix: saved directions are restored from Home Assistant user data again when the browser storage is empty. The card read Home Assistant's reply without unwrapping its `value`, so the copy in Home Assistant was never used (since 0.1.4).

## 0.1.5 - 2026-12-02

- Find all related entities (AQI, PM2.5, PM10, VOC, NO2, filter life, temperature, humidity, night mode, oscillation controls, sleep timer) by their hass_dyson translation key first (enabled hass_dyson entities only) and use the name hints only as fallback. Before, entities with localized names were missed, for example the HEPA filter life in German ("HEPA-Filter Lebensdauer") and the AQI sensors. The AQI badge prefers the air quality category and falls back to the numeric index.
- Show sensor detail values with Home Assistant's own formatting (translated states, localized numbers and units) instead of the raw state. Badge and chip colours are still computed from the raw state.

## 0.1.4 - 2026-08-07

- Persist direction presets to Home Assistant frontend user data in addition to browser localStorage.
- Recover direction presets from user data after browser storage loss and show a warning when preset persistence fails.
- Add a one-time console version banner for the card.
- Streamline the `Live Dyson Debug` panel to highlight direction preset sync status and last sync timestamp.
- Open the entity more-info/history view when tapping PM2.5 or PM10 chips.
- Document preset persistence behavior, PM history tap actions, and the `show_debug` option in the README.

## 0.1.3 - 2026-07-17

- Tokenize card-wide colors against Home Assistant theme variables and remove fixed dark-mode CSS overrides to follow active themes consistently.
- Add optional `sleep_timer_entity` config override for setups that expose the timer through `number` or `input_number` helpers.
- Rework sleep timer UX to show quick-set buttons only when inactive, and a centered remaining-time display with cancel action while running.
- Switch custom sleep timer input from hours to minutes (`1..480`) and improve localized labels (`Deaktiviert`, `Minute`/`Minuten`).
- Preserve focus while typing in the custom sleep timer input to avoid interrupted edits during state updates.
- Improve sleep timer parsing to support multiple duration formats and make active timer detection more reliable.
- Add service-domain fallback for helper entities when no Dyson device id is available (`number.set_value` / `input_number.set_value`).
- Fix Auto mode toggle by resolving preset mode values case-insensitively and using a safe non-Auto fallback when disabling Auto.
- Add `hide_unsupported` card option to fully hide unavailable controls and info sections instead of only disabling them.
- Add `hide_empty_sensors` card option to hide sensor badges when values are missing, `unknown`, or `unavailable`.
- Improve same-device entity discovery to better match localized (for example German) Dyson entities for night mode, oscillation controls, and sleep timer helpers.
- Normalize hint matching across entity id, entity name, and original name to make detection more robust across naming styles.
- Guard sleep timer actions behind detected timer availability to avoid showing or invoking timer controls on unsupported devices.
- Document the new configuration options in the README with an updated YAML example.

## 0.1.2 - 2026-05-09

- Show saved direction presets as icon markers on the direction wheel.
- Align preset markers and the draggable direction handle to the outer wheel radius.
- Refresh the README preview image with the current direction preset UI.

## 0.1.1 - 2026-05-07

- Move the airflow speed percentage out of the vertical slider rail and place it between the slider and power button.
- Reduce the direction wheel headroom below the sensor badges for a tighter mobile layout.
- Refresh README wording, related-project links, and transparent icon artwork.

## 0.1.0 - 2026-05-07

- Prepare the dashboard card repository for HACS custom repository use.
- Document HACS Dashboard installation, manual installation, quick-start YAML, controls, sensors, entity discovery, compatibility, and troubleshooting.
- Add HACS-style README badges and repository artwork.
- Add `content_in_root` to `hacs.json`.
- Run HACS validation on a daily schedule in addition to push and pull request events.
- Remove the stale `show_debug` editor option from the production card config form.
- Remove the default oscillation width setting and add a right/left airflow control side option.
- Document that direction presets are saved in browser `localStorage` with direction only.
- Remove sweep width and airflow speed from direction preset save/apply behavior.
