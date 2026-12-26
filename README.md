# CS Design System

A React component library and its twin in Figma, connected by one set of design
tokens. Built by [Carol Sánchez Agenjo](https://github.com/csagenjo) as a study
of how design, code and AI agents can work from the same source.

- **One source of truth.** Figma variables are exported and checked, and the
  components read them as CSS custom properties. No loose colours or sizes.
- **Two themes, light and dark.** Retail and Youth, switched with an attribute.
- **Accessibility as a gate.** Every piece and variant sits in a gallery that is
  scanned with axe (WCAG 2.2 AA rules) in both themes and both modes.
- **Documentation for agents too.** Every component says when to use it, when
  not to, and which one to use instead, so an AI agent can choose without guessing.

## Run it

Needs Node 24.

```bash
git clone https://github.com/csagenjo/cs-design-system.git
cd cs-design-system
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Test bench with example screens, at `http://localhost:5173` |
| `npm run build` | Production build |
| `npm run a11y` | Scans the component gallery with axe |
| `npm run tokens:check` | Checks the token exports: links, layers and counts |
| `npm run index` | Regenerates the package entry point |

`npm run a11y` needs a browser the first time: `npx playwright install chromium`.

## Use it

```jsx
import { Button, InputText } from './src/index.js';
import './src/tokens.css';
import './src/foundations.css';

<InputText label="Email" />
<Button>Send</Button>
```

Theme and mode are attributes on `<html>`: `data-theme="youth"`, `data-mode="dark"`.

## How it is organised

```
src/components/   atoms
src/organisms/    composed from atoms
src/layouts/      page templates: frame and slots, no content
src/tokens.css    CSS variables
tokens/           Figma variable exports
docs/             documentation
```

Colour goes through four layers, so a theme or a mode can change without
touching a component:

```
Component → Mode (light, dark) → Theme (Retail, Youth) → Base (raw values)
```

A fifth collection, Device, holds typography, spacing and page margins for
mobile, tablet and desktop.

## Documentation

| Document | What it is for |
|---|---|
| [Component index](docs/component-index.md) | The full list, one line per piece |
| [Component inventory](docs/component-inventory.md) | How to use each piece, with its accessibility |
| [Layouts](docs/layouts.md) | The page layouts and when to pick each one |
| [Architecture](docs/architecture.md) | How the code is organised |
| [Token architecture](docs/token-architecture.md) | Layers, naming and audits (in Spanish) |
| [Accessibility audit](docs/accessibility-audit.md) | WCAG 2.2 AA audit and plan |
| [Changelog](docs/changelog.md) | History and decisions (in Spanish) |
| [CLAUDE.md](CLAUDE.md) | Instructions for AI agents |

## Status

A personal project in progress. Components are built and documented. Next:
page templates, and an agent that builds a screen from a written brief using
only what is in the system.
