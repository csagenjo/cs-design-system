# Architecture

How the code is organised and the patterns every component follows. Tokens have
their own document, `docs/token-architecture.md`; the rules in detail are in
`docs/component-rules.md`. How each piece was built, session by session, is in
`docs/history/build-log.md`.

## Layers

| Layer | Folder | Rule |
|---|---|---|
| 1 · Atoms | `src/components/` | Style only with their own tokens. They may instance other atoms, never copy them |
| 2 · Organisms | `src/organisms/` | Compose atoms. Tokens of their own only for layout |
| 3 · Page templates | `src/layouts/` | Page frame and slots. No content |

Folders are flat: one file per piece. Files that start with `_` are internal
helpers. `src/index.js` is the package entry point, generated with
`npm run index`.

Shared behaviour lives in helpers, so it is fixed once:

| Helper | What it does |
|---|---|
| `_inputBase.js` | Box, states and icons of the text fields, and `injectStyles` |
| `_focus.js` | Finds what can take focus, and decides which open layer Escape closes |
| `_floating.js` · `_popoverDismiss.js` | Position and dismissal of anything that opens over the page |
| `_useModal.js` | Focus trap, Escape and focus return in modals |
| `_rovingFocus.js` | Arrow-key navigation inside a group |
| `_devWarn.js` | Warnings in development only |

## Styles

- Each component injects its CSS once; there is no CSS-in-JS library.
- Classes always start with `.ds-`.
- `src/tokens.css` holds every variable. `src/foundations.css` holds what
  applies to the whole system: the font, reduced motion and forced colours.
  Import both.
- States are native pseudo-classes (`:hover`, `:active`, `:focus-visible`),
  not props.

## Variables

```css
--ds-{component}-[variant-]{property}-{element}-{state}   /* --ds-tabs-fg-icon-error */
```

The order matches the Figma token (`tabs/all/fg/icon/error`), without `all`.
A component's variables point to Mode for colour and to Device for size. JSX
reads only the component's own variables, with one exception: typography comes
straight from Device (`--ds-fontSize-label-md`).

When a family shares its structure, the shared tokens live in a common group and
each piece adds only what is really its own: `input/common/*` for the fields,
`steps/common/*` for the steps.

## Themes and modes

| | Default | Switch |
|---|---|---|
| Theme | Retail | `<html data-theme="youth">` |
| Mode | The one the system uses | `<html data-mode="dark">` |

Youth swaps the primary and secondary brand families at the same step, so
contrast stays the same.

**`inverse` or `onColor`.** They look the same in light mode and split in dark
mode. Look at the background first: if it flips with the mode (`bg/inverse`),
use `inverse`; if it is a brand or status colour that stays the same, use
`onColor`, which is white in both modes.

## Patterns

**Focus.** Two rings: a 2 px gap and a 2 px outer ring in the system focus
colour. Loose controls (buttons, checkboxes, fields) reserve a 4 px focus area
around them in every state, so nothing moves when focus arrives. Stacked rows
(lists, cells, steps) draw both rings inside.

**Hover.** Three families: blue background on rows and options, a veil over any
background on buttons and links, and only the border on text fields.

**Icons.** Always through the `Icon` atom, which takes its colour from the
parent with `currentColor`. The parent picks it by contrast with its background,
not by variant.

**Slots.** Free content is a `Content` slot in Figma and `children` in code. The
slot adds no padding or layout.

**Composition before configuration.** Figma sometimes needs a fixed number of
variants, such as 2 to 7 steps. Code takes an array or `children` instead.

**Tables.** `Table` and `TableRow` arrange cells with ARIA table roles over
flexbox, and have no background or border of their own.

## Checks

| Command | What it proves |
|---|---|
| `npm run build` | Everything compiles |
| `npm run a11y` | 0 axe failures in the gallery, in both themes and both modes. Disabled elements are exempt from contrast |
| `npm run tokens:check` | Every token link resolves, no layer is skipped, and the documented counts are up to date |

Automatic checks don't replace a manual review: see
`docs/accessibility-audit.md`.
