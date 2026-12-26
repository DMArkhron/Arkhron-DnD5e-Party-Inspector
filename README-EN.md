# Arkhron [D&D5e] — Party Inspector

[Português (Brasil)](README.md) · [English](README-EN.md) · [Español](README-ES.md) · [Русский](README-RU.md) · [Deutsch](README-DE.md) · [Français](README-FR.md) · [Italiano](README-IT.md)

[Português](README.md) | Early test version 0.6.0

A GM-only token and party statistics inspector for Foundry VTT 13.341 through V14 and D&D 5e 5.0.4 or newer (as declared in the manifest). Requires Arkhron Hub 0.6.0 or newer. Interface in Brazilian Portuguese, English, Spanish, Russian, German, French and Italian.

## Installation

Open Add-on Modules → Install Module and paste:

```text
https://raw.githubusercontent.com/DMArkhron/Arkhron-DnD5e-Party-Inspector/main/module.json
```

Alternatively, extract the versioned [ZIP](https://github.com/DMArkhron/Arkhron-DnD5e-Party-Inspector/releases/download/v0.6.0/arkhron-party-inspector-v0.6.0.zip) inside a folder named `arkhron-party-inspector` in Data/modules. Enable the module and Arkhron Hub in a D&D 5e world. All scene toolbar shortcuts are in the Hub.

## Features

- Quick inspector for selected scene tokens, including NPCs.
- Persistent world-specific party board with manually pinned tokens.
- Drag world actors from the Actors directory into the board; search cards and collapse stat groups.
- Green HP bars and visual metrics, with chips for movement, saving throws and defensive traits.
- Class and level summaries, including multiclass characters; visual field configuration with bulk selections.
- Health state on hover: shows above the token whether the creature is unharmed, wounded, unconscious or dead, without revealing its HP. The GM chooses whether everyone, only the GM or nobody sees it.
- Editable health states: change names, colors and percentages, and add or remove states for each sheet type (character, NPC, vehicle).
- Independently configurable fields for each inspector: HP, AC, spell save DC, spell attack, passive skills, movement, senses, saving throws, abilities, immunities, resistances, vulnerabilities, conditions, spell slots and more.
- Open character sheets or locate tokens in the current scene.
- Alt+P opens the party board.
- Read-only actor and token inspection using ApplicationV2.

## Testing

Run `node --test tests/*.test.mjs`. Data extraction tests pass; in-game validation is still pending. Test in a sandbox before using in a live campaign.

## License

[Arkhron Free Access and Distribution License v1.0](LICENSES/Arkhron.en.md)

Use in paid or commissioned games is permitted. Selling copies or charging for access to the module or system requires permission. These terms apply to DM Arkhron’s original materials. Third-party licenses and the terms of already distributed versions continue to apply.

[Português (Brasil)](LICENSE) · [English](LICENSES/Arkhron.en.md) · [Español](LICENSES/Arkhron.es.md) · [Русский](LICENSES/Arkhron.ru.md) · [Deutsch](LICENSES/Arkhron.de.md) · [Français](LICENSES/Arkhron.fr.md) · [Italiano](LICENSES/Arkhron.it.md)
