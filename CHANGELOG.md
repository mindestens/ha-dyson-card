# Changelog

## Unreleased

No unreleased changes.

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
