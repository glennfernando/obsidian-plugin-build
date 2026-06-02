# Polymath Foundations

An [Obsidian](https://obsidian.md) plugin for building **polymath** capacity—not shallow dabbling, but deliberate foundations that compound across domains.

## Six pillars

| Pillar | Purpose |
| ------ | ------- |
| **Cognitive leverage** | Multiply thinking with models, tools, and borrowed expertise |
| **Cognitive optimization** | Tune attention, recall, and learning loops via small experiments |
| **Smart elimination** | Free bandwidth by cutting low-ROI commitments and inputs |
| **Skill stacking** | Design rare intersections of complementary skills |
| **Habit stacking** | Anchor micro-learning to existing daily routines |
| **Offline pattern recognition** | Random triggers + unrelated ideas to train associative thinking |

## Features

- **Polymath dashboard** (ribbon gem icon or command palette)
- **Practice modals** with shuffled prompts per pillar
- **Structured practice notes** with YAML frontmatter in your vault
- **Offline pattern drills** — random trigger activity + 2–3 random notes to connect
- **Session logging** with streak tracking (local only)
- **Daily rotation** — random pillar for variety
- Optional **daily reminder** (local notice, no network)

## Install (development)

1. Clone or copy this folder to `<Vault>/.obsidian/plugins/polymath-foundations/`
2. Run:

```bash
npm install
npm run build
```

3. Enable **Polymath Foundations** under **Settings → Community plugins**
4. Reload Obsidian

For live development, run `npm run dev` and reload after changes.

> The plugin `id` in `manifest.json` is `polymath-foundations`. The folder name under `.obsidian/plugins/` should match for local development.

## Usage

1. Open **Polymath Foundations** from the ribbon or command palette.
2. Select **Practice** on any pillar for a guided prompt session.
3. Use **New note** to create a templated worksheet in `Polymath/` (configurable).
4. Run **Offline pattern drill** when you want forced connections away from the desk.
5. Configure idea folders and custom triggers in **Settings → Polymath Foundations**.

## Privacy

All data stays in your vault and Obsidian’s plugin `data.json`. No network requests, analytics, or cloud services.

## License

MIT
