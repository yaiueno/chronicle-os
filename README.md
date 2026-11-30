# ChronicleOS

**An open-source, browser-first, BYOK living-world simulation OS.**

- **Live Demo (GitHub Pages)**: https://yaiueno.github.io/chronicle-os/

ChronicleOS turns an LLM (or the built-in zero-key Demo engine) into a persistent, multi-application world simulation desktop. Every directive you issue updates a structured JSON world state (`WorldState`) and ripples simultaneously across an interactive 187-state GeoJSON world map, a broadsheet newspaper wire, an in-world social feed, direct NPC diplomacy threads, domestic factions & sealanes, and historical sparkline telemetry.

> **日本語概要**: ChronicleOS は、完全ブラウザ完結・MITライセンス・BYOK（OpenRouter / OpenAI互換 / Gemini / ローカル Ollama）対応のオープンソース世界シミュレーション OS（v0.3）です。1936年シナリオ「嵐の前夜（1936: Eve of Storm）」では**187領域ステート割 GeoJSON 世界地図**（中国5分割・満州国・ラインラント非武装地帯・パレンバン油田等）を搭載し、地図上の州クリックから即座に「侵攻・防備・外交・諜報・電文」を発令できます。APIキーなしのローカル Demo モードですぐに試せます。

---

## Key Features (v0.3)

- **Zero-Backend Static SPA**: Runs entirely in the browser with IndexedDB persistence (`chronicle-os-db`) and `localStorage` key storage. No external Google Fonts or telemetry calls—fully offline-ready.
- **187-State GeoJSON Cartography & Immediate Order Drawer**: High-precision equirectangular SVG map splitting key theaters into strategic states (`CHN_NORTH`, `YEN`, `CHN_CENTRAL`, `CHN_SOUTH`, `CHN_WEST`, `MNK`, `DEU_RHINE`, `IDN_SUMATRA`), with zoom/pan, camera presets, Political/Defense overlay toggle, Pacific-safe antimeridian sealane arcs, dynamic zero-token territory repainting, and an inline Tactical State Drawer for immediate execution.
- **4 National State Anchors**: Scenarios track **Domestic Factions & Coup Risk** (`domesticFactions`), **Maritime Sealanes** (`sealanes`), **Multi-month National Projects** (`nationalProjects`), and **Accumulating Stress Anchors** (`stressAnchors`) with live alerts on the Command Desk and detailed telemetry in Metrics & Factions.
- **Scenario Objectives & Story Beats**: Built-in scenarios feature multi-turn story beats, concrete turn deadlines, live win/crisis condition tracking, and full snapshot rollback for branching timelines.
- **BYOK & Local LLM Support**:
  - **Demo Engine**: Built-in story-beat simulator with command validation and state-level territory mutations (works offline with zero API keys).
  - **OpenAI-Compatible / OpenRouter / DeepSeek / Groq**: Supports `response_format: json_object` with automatic fallback retry.
  - **Google Gemini API**: Direct REST integration with `responseMimeType: "application/json"`.
  - **Local Ollama**: Connect directly to `http://localhost:11434/v1` (with `OLLAMA_ORIGINS="*"`).
- **Map-First Multi-App Desk OS**:
  - **Desktop Tiling & Map Focus Toggle**: Wide 4:8 split giving Cartography 56% upper-right height beside World Press & Pulse Feed, plus one-click full-height Map Focus expansion.
  - **Command Desk, World Press, Pulse Feed, Comms Desk, Metrics & Factions, World Studio, and PNG Report Cards**.

---

## Built-in Scenarios

1. **1936: Eve of Storm** (`storm-1936`, default) — 187-state GeoJSON world featuring divided China provinces, Manchukuo, Rhineland DMZ, Palembang oil routes, domestic coup pressures, and multi-month dockyard projects.
2. **Pacific Flashpoint 2027** — Subsea trunk cable sabotage and maritime corridor crisis across the First Island Chain.
3. **1868: Dawn of Meiji** — Alternate-history Restoration statecraft along the Toba-Fushimi highway and treaty ports.
4. **Aegis-9: Orbital Colony** — Hard sci-fi Lagrange L4 cylinder habitat balancing radiator damage, labor unrest, and corporate levies.

---

## Deploy to GitHub Pages (1-Click Setup)

This repository includes [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
To publish your own live demo URL:
1. Push this directory as the root of a GitHub repository (`main` branch).
2. Open **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` automatically runs tests, builds `dist/`, and deploys the live site.

---

## World Pack v1 Format (`.chronicle.json`)

Worlds can be exported and shared as portable single-file JSON packages:

```json
{
  "format": "chronicle-world-pack",
  "version": 1,
  "exportedAt": "2026-11-30T09:00:00.000Z",
  "world": {
    "id": "...",
    "title": "Pacific Flashpoint 2027",
    "date": "2027-04-12",
    "turn": 1,
    "objective": { ... },
    "metrics": [ ... ],
    "regions": [ ... ],
    "factions": [ ... ],
    "characters": [ ... ],
    "news": [ ... ],
    "socialPosts": [ ... ],
    "timeline": [ ... ]
  }
}
```

---

## Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Run unit tests (Vitest)
pnpm test

# Type-check and build static bundle (outputs to dist/)
pnpm build

# Preview production build
pnpm preview
```

### Browser Ollama Tip

```bash
OLLAMA_ORIGINS="*" ollama serve
```

---

## License

Released under the [MIT License](./LICENSE). All built-in scenarios, UI assets, and simulation prompts are original works.
