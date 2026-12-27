# CLAUDE.md — CS Design System

Instructions for AI agents working in this repo. React component library with
its twin in Figma; Figma is the source of truth.

Repo: https://github.com/csagenjo/cs-design-system · Figma fileKey: in `CLAUDE.local.md` (not in the repo; if it is missing, ask for it)

## 1. Read first

| To… | Read |
|---|---|
| Choose a component | `docs/component-index.md` — one line per piece, always first |
| Use a component | `docs/component-inventory.md` — only the entries you need |
| Create or change a component or token | `docs/component-rules.md`, then its row in `docs/component-notes.md` |
| Lay out a page | `docs/layouts.md` |
| Build a screen from Figma | `docs/pipeline-figma-mcp.md` and `docs/screen-brief.md` |
| Understand the tokens or the code | `docs/token-architecture.md` · `docs/architecture.md` |
| See what is pending or already decided | `docs/tech-debt.md` · `docs/changelog.md` |

## 2. Stack and structure

React 19 · Vite · lucide-react · Node 24

```
src/components/      Layer 1: atoms
src/organisms/       Layer 2: composed from atoms
src/layouts/         Layer 3: page templates (frame and slots, no content)
src/tokens.css       CSS variables
src/foundations.css  font, reduced motion, forced colours; always import with tokens.css
src/__a11y/          gallery with every piece and variant
src/App.jsx          test bench, overwritten freely
tokens/              Figma variable exports, one folder per collection
```

`npm run dev` · `npm run build` · `npm run a11y` · `npm run tokens:check` · `npm run index`

## 3. Tokens

`Component → Mode → Theme → Base`; `Device` runs in parallel for type, spacing and layout.

- Colour never skips a layer: skipping breaks dark mode and theming.
- JSX uses only `--ds-{component}-*`. Exception: typography comes straight from Device.
- Names put the property first: `component/variant/property/element/state`.
- The outer size of every component and every line height is a multiple of 8.
- On a brand or status colour, use `onColor` (white in both modes), not `inverse`.

## 4. Component rules

- Import and instance atoms; never re-implement one inside another.
- Icons only through the `Icon` atom, coloured by `currentColor`.
- Focus: double ring inside a 4 px focus area that is always reserved.
- Free content goes in a `Content` slot in Figma and in `children` in code.
- Screen-reader texts are in English and passed by prop.
- New pieces only when a real case needs them.

## 5. Never

- Loose hex, `rgba()` or px in JSX, or Mode and Base variables from JSX.
- Classes without the `.ds-` prefix.
- Delete a Figma variable before re-linking everything that uses it.
- Name an employer, a client or a third-party product, or bring in their files, in code, docs or commits.
- Invent a component, an icon or a style: if it is missing, stop and ask.

## 6. Components

Atoms, organisms and page templates are listed in `docs/component-index.md`;
versions and decisions, in `docs/component-notes.md`. When a piece changes,
update both, plus `docs/component-inventory.md` and its Figma guide
("{Name} — How to use & Accessibility").

## 7. Workflow

1. **Explore** — `tokens.css` and the Figma node.
2. **Plan** — API, missing tokens, differences with Figma. No code yet; wait for approval.
3. **Code** — component, gallery with all variants, `build` and `a11y` with no failures, light and dark screenshots.
4. **Docs** — index, inventory, notes and Figma guide. No known gaps between code and Figma.
5. **PR** — never merged by the agent. Commits: `Add|Update|Fix Component: description`.

Figma MCP: read the `figma-use` skill before every `use_figma`. Lucide is a
connected library; don't create local icons.
