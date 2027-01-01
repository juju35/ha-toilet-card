# Changelog

## 1.1.5 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.4 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.1.3 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.1.2 - 2026-12-26

### Fixes
- The card was drawn again at every update of Home Assistant, several times a second, when the toilet tells its last descaling or filter change.
- The dashboard no longer jumps back up when the card is drawn again.

## 1.1.1 - 2026-12-23

### Fixes
- **TOTO Washlet**: the settings could not be changed until each one had been set elsewhere in Home Assistant.
- A setting refused by Home Assistant goes back to the value of the toilet, instead of showing the new one for 45 seconds.
- A setting never sent starts at its first level.
- *Small flush* lights up when it is pressed, not *Flush*.
- The header says the word of a setting chosen in a list ("40 °C"), not its rank.
- A scale of two steps is no longer shown as an on / off button.
- A list of figures that do not follow each other only sends its own options.

### Performance
- The entities of the toilet are picked once, not at every update of Home Assistant.

## 1.1.0 - 2026-12-22

### Features
- **Other brands**: Villeroy & Boch ViClean, Axent, TOTO Washlet and Alpha Bidet by infrared, Jomoo SQ9650, and the generic Bluetooth toilets of two integrations. Each one shows its own commands and settings, whether they are numbers, lists or switches.
- **Small flush**, for the toilets that have one, and the **lid** opened or closed by a list or two buttons; the header follows it when the toilet tells where it is.
- **More settings**: rotating and pulsating spray, automatic flush, automatic odour removal, automatic night light, energy saving, nozzle out for cleaning.
- **Lamp**: a toilet with its own coloured light has it in the header, in its colour.
- **Toilets that tell nothing back** (infrared): with `show_presence: true`, the header shows for a few seconds what was just pressed.
- The settings that are only on or off have one button.

## 1.0.0 - 2026-12-22

### Features
- **Toilet Card** (`custom:toilet-card`): a Geberit AquaClean shower toilet. Its commands first (shower, lady shower, dryer, stop, flush, lid, odour extraction, night light), then the **settings** of the shower, the **night light** with its seven colours, and the other settings of the model.
- **Care**: the days left before the descaling and the filter change, the descaling followed step by step with its time left, the cleaning, and the errors the toilet reports.
- **Private by default**: the card does not tell that someone is seated, nor that the shower or the dryer runs; `show_presence: true` shows it.
- **Illustrated header**: the toilet in section, with its jet, its warm air, its flush, its descaler and its night light in the colour set on it; night with a dark theme.
- **Toilet Mini Card** (`custom:toilet-mini-card`): the illustrated header alone, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
