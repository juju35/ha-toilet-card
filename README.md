# ha-toilet-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-toilet-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-toilet-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-toilet-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-toilet-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-toilet-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-toilet-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-toilet-card)](https://github.com/juju35/ha-toilet-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-toilet-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/icon.svg" alt="Toilet Card" width="120"></p>

<p align="center">
  <a href="https://www.geberit.com"><img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/geberit.png" alt="Geberit AquaClean" height="48"></a>
  <a href="https://www.toto.com"><img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/toto.png" alt="TOTO" height="48"></a>
  <a href="https://www.home-assistant.io/integrations/alpha_bidet_infrared/"><img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/alpha-bidet.png" alt="Alpha Bidet" height="48"></a>
</p>

An illustrated Lovelace card for **smart shower toilets** (Geberit AquaClean, TOTO Washlet, Villeroy & Boch ViClean, Axent, Alpha Bidet, Jomoo…): the commands, the settings of the shower, the night light, the descaling and the filter — without telling who is using it.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-toilet-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Toilet](#screenshots) | `custom:toilet-card` | The commands, the settings of the shower and of the night light, then the care of the toilet. |
| [Toilet mini](#toilet-mini) | `custom:toilet-mini-card` | The illustrated header alone, with a zoom to the full card. |

| Ready | Shower running (`show_presence: true`) |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-ready.png" alt="Ready" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-shower.png" alt="Shower running" width="400"> |

## Features

- **Commands**: shower, lady shower, dryer, stop, flush, small flush, lid, odour extraction and night light — only those of your model
- **Shower settings**: spray intensity, spray arm position and water temperature, step by step
- **Night light**: off, on or when someone comes near, its brightness and its seven colours
- **Other settings**, folded by default: oscillating, rotating or pulsating spray, lady shower, seat heating, dryer, automatic lid, automatic flush, energy saving…
- **Care**: the days left before the next descaling and the filter change, with the buttons to descale, to clean and to reset the filter, asked twice
- **Descaling under way**: it comes first, with its step and its time left
- **Errors** reported by the toilet, first on the card
- **Private by default**: nothing tells that someone is seated, that the shower or the dryer runs, nor how often the toilet is used
- **Illustrated header**: the toilet in section, its jet as strong as it is set, its warm air, its flush, its descaler, its night light in its real colour; night with a dark theme
- **Mini card**, with a zoom to the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/geberit-icon.png" alt="Geberit AquaClean" width="16"> | [Geberit AquaClean](https://github.com/jens62/geberit-aquaclean) | Mera Comfort, Mera Classic, Sela, Alba and the other models it reads: each one with its own commands and settings |
| | [Villeroy & Boch ViClean](https://github.com/kolomiichenko/ha-viclean) | Bluetooth: rear and lady shower, intensity, position, temperature, the sprays, the nozzle out for cleaning |
| | [Axent](https://github.com/kaattz/ha-axent) | Bluetooth: showers, dryer, both flushes, lid, night light, cleaning, seat heating and the automatic functions |
| | [Smart Toilet BLE](https://github.com/rafal83/ha-smart-toilet-ble) | Bluetooth, generic toilets (DM and SKS protocols): showers, dryer, flushes, lid, night light and coloured lamp, levels |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/toto.png" alt="TOTO" width="16"> | [TOTO Washlet](https://github.com/dudeofawesome/home-assistant-toto-washlet) | Infrared: showers, dryer, flushes, lid, odour extraction, levels, bowl light |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/toto.png" alt="TOTO" width="16"> | [Toto Washlet IR](https://github.com/alvinchen1/totowashletir) | Infrared: showers, dryer, flushes, cleaning |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/images/alpha-bidet.png" alt="Alpha Bidet" width="16"> | [Alpha Bidet Infrared](https://www.home-assistant.io/integrations/alpha_bidet_infrared/) (built in) | Infrared: showers, dryer, water and seat temperature |
| | [Jomoo SQ9650](https://github.com/sxz799/jomoo_sq9650_ble) | Bluetooth: both flushes, lid, night light, seat heating, faults |
| | [Smart Bidet](https://github.com/sleikang/smart_bidet_ha) | Bluetooth, toilets seen as "Intelligence bidet": showers, dryer, flush, lid, cleaning, levels |

The card was written from the code of these integrations: Geberit AquaClean is the most complete, and feedback on the others is welcome.

What each Geberit model shows:

| | Mera Comfort | Mera Classic | Sela | Alba |
|---|:---:|:---:|:---:|:---:|
| Shower and its settings | ✓ | ✓ | ✓ | ✓ |
| Lady shower | ✓ | ✓ | ✓ | |
| Dryer, odour extraction | ✓ | ✓ | | |
| Flush, lid, stop | ✓ | ✓ | ✓ | |
| Night light | ✓, with its colours | | On / off | |
| Automatic lid, seat heating | ✓ | | | |
| Descaling | ✓ | ✓ | ✓ | Followed only |
| Errors, usage counters | | | | ✓ |

## Prerequisites

- Home Assistant 2024.8 or later
- One of the [integrations above](#supported-integrations), with the toilet set in it

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-toilet-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-toilet-card` — Type: **Dashboard**
3. Open **Toilet Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-toilet-card/ha-toilet-card.js`.

### Manual

1. Download `ha-toilet-card.js` and the `ha-toilet-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-toilet-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-toilet-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor, except `entities`. In YAML:

```yaml
# The toilet found
type: custom:toilet-card

# Two toilets: choose the device
type: custom:toilet-card
title: Toilet upstairs
device: 0123456789abcdef0123456789abcdef

# Show when it is occupied, the shower and the dryer running
type: custom:toilet-card
show_presence: true

# The mini card
type: custom:toilet-mini-card
```

| Option | Type | Default | Description |
|---|---|---|---|
| `device` | string | The first toilet | The device of the toilet |
| `show_presence` | boolean | `false` | Show that someone is seated, what is running, and the usage counters (see [Privacy](#privacy)) |
| `settings` | string | `open` | The settings of the shower: `open`, `folded` or `none` |
| `night_light` | string | `folded` | The night light: `open`, `folded` or `none` |
| `more` | string | `folded` | The other settings: `open`, `folded` or `none` |
| `usage` | string | `open` | The usage counters (Alba, with `show_presence`): `open`, `folded` or `none` |
| `entities` | map | | YAML only: a role and its entity, for an entity the card does not find (see below) |
| `title` | string | `Shower toilet` | Card title |
| `show_title` | boolean | `true` | Show the title |
| `show_subtitle` | boolean | `true` | The line under the title |
| `navigation_path` | string | | A tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | The illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | The animations of the header |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

Both cards take every option; the mini card uses the ones of its sections once zoomed in. Only `zoom` is its own.

The entities are found by themselves, even renamed ids as long as their name is kept. For the others, `entities` gives them by role:

```yaml
type: custom:toilet-card
entities:
  b_flush: button.my_flush
  descale_days: sensor.my_days_before_descaling
```

The main roles: `seated`, `shower`, `lady`, `dryer` (what runs), `b_shower`, `b_lady`, `b_dryer`, `b_stop`, `b_flush`, `b_lid`, `b_odour` (the buttons), `pressure`, `position`, `temperature` (the settings), `descale_days`, `descale_last`, `filter_days`, `filter_last` (the care).

## Privacy

A dashboard is often seen by the whole house. By default the card never tells that someone is there:

- the status is *Ready*, whether someone is seated or not; the shower and the dryer never show as running
- their buttons always look the same, although the toilet only accepts them once someone is seated
- the usage counters are left out

`show_presence: true` shows all of it, and greys the buttons that do not work yet. The card only chooses what it shows: the entities stay readable in Home Assistant itself.

## Screenshots

| Night light | Descaling |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-light.png" alt="Night light" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-descaling.png" alt="Descaling" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-light-dark.png" alt="Night light, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-descaling-dark.png" alt="Descaling, dark" width="400"> |

| AquaClean Alba | Error |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-alba.png" alt="AquaClean Alba" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-error.png" alt="Error" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-alba-dark.png" alt="AquaClean Alba, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-error-dark.png" alt="Error, dark" width="400"> |

| Narrow |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-narrow.png" alt="Narrow" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-narrow-dark.png" alt="Narrow, dark" width="400"> |

| Villeroy & Boch ViClean | Axent |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-viclean.png" alt="Villeroy & Boch ViClean" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-axent.png" alt="Axent" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-viclean-dark.png" alt="Villeroy & Boch ViClean, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-axent-dark.png" alt="Axent, dark" width="400"> |

| A toilet with a coloured lamp | The same, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-lamp.png" alt="Coloured lamp" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-lamp-dark.png" alt="Coloured lamp, dark" width="400"> |

| Ready, dark | Shower running, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-ready-dark.png" alt="Ready, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-shower-dark.png" alt="Shower running, dark" width="400"> |

### Animations

Still with `animations: false`, or when the system asks for reduced motion.

| Shower | Lady shower | Dryer |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-shower.gif" alt="Shower" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-lady.gif" alt="Lady shower" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-dryer.gif" alt="Dryer" width="280"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-shower-dark.gif" alt="Shower, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-lady-dark.gif" alt="Lady shower, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-dryer-dark.gif" alt="Dryer, dark" width="280"> |

| Flush | Odour extraction | Night light |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-flush.gif" alt="Flush" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-odour.gif" alt="Odour extraction" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-light.gif" alt="Night light" width="280"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-flush-dark.gif" alt="Flush, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-odour-dark.gif" alt="Odour extraction, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-light-dark.gif" alt="Night light, dark" width="280"> |

| Descaling | Spray arm cleaning | Error |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-descaling.gif" alt="Descaling" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-cleaning.gif" alt="Spray arm cleaning" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-error.gif" alt="Error" width="280"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-descaling-dark.gif" alt="Descaling, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-cleaning-dark.gif" alt="Spray arm cleaning, dark" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-anim-error-dark.gif" alt="Error, dark" width="280"> |

### Toilet mini

The button at the top right opens the full card in place; a second press folds it back.

| Ready | Shower running | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-mini-ready.png" alt="Ready" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-mini-shower.png" alt="Shower running" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-mini-zoom.png" alt="Zoomed in" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-mini-ready-dark.png" alt="Ready, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-mini-shower-dark.png" alt="Shower running, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-toilet-card/main/screenshots/toilet-mini-zoom-dark.png" alt="Zoomed in, dark" width="320"> |

## How it works

- **A few seconds late**: the Geberit integration reads the toilet over Bluetooth every 30 seconds by default, so the card follows with that delay
- **Commands**: the buttons of the integration. On Geberit and Axent, the shower, the lady shower and the dryer only work once someone is seated: the toilet decides, not the card
- **Infrared**: a Washlet or an Alpha Bidet tells nothing back. The levels are the last ones sent from Home Assistant, not those of the remote; one never sent shows a dash, and *+* gives it its first value
- **Flush and odour extraction**: on most toilets, no entity tells that they run. The header shows them for a few seconds after a press in the card, and only there
- **Lid**: its position is known on Axent and Jomoo alone, and drawn with `show_presence: true`. Elsewhere it is drawn open while something runs
- **Settings**: several presses in a row are sent once, and shown at once while the toilet is read again
- **Night light**: the header shows it when it is set to *On*, in its colour when it is known. In *When near*, nothing tells whether it is lit. Geberit says that a change of colour or brightness sometimes needs the toilet switched off for 30 seconds
- **Descaling, cleaning, filter**: asked twice, the second press within four seconds

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-toilet-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with mock data into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/toilet-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-toilet-card/blob/main/CHANGELOG.md)
3. Merge a `feat` or `fix` pull request: the **Release** workflow builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-toilet-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-toilet-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
