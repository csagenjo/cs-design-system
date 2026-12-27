# Layouts

The seven page layouts of the CS Design System. Layouts 1–6 are back-office
screens; layout 7 is a content page (article or case study).
This is the base for step 5 of the project (the layout-generation agent): the
agent reads `docs/component-index.md` to pick pieces and this file to place
them on a page.

Status (27/12/2026): layout 1 · Basic is built in code (`BasicLayout` +
`ContentGroup`) and still has to become a component in Figma; layouts 5 and 6
are built in Figma and in code (`DashboardGridLayout`, `DashboardMainLayout`);
layout 7 is a template in Figma, not built in code; layouts 2–4 are analysis
only. Gaps are listed at the end.

Templates live in `src/layouts/` (one per layout) and only hold the frame and
its slots, never content. Their Figma twins are specified in
`docs/figma-twin-layouts.md`.

## Shared skeleton

Layouts 1–6 use the same frame around their content (layout 7 has its own,
see below):

| Area | Piece | Rules |
|---|---|---|
| Top bar | TopNavigation | Always present |
| Side menu | SidebarMenu | Hidden (collapsed) by default. When shown: feature title is mandatory, up to 3 navigation levels, items with a chevron only show or hide their children (they don't navigate). Clicking the content area hides it (`collapseOnDismiss`) |
| Page header | PageTitle | Breadcrumb on Desktop (`nav={{ type: 'breadcrumb' }}`). Title is always Headline level 1. Optional description of one line, never two (`description`; if it doesn't fit it ends with "…") |
| Content | the layout below | With the side menu shown, the content shrinks to the available width; it never goes under the menu |
| Canvas | `layout/all/bg/generic` (→ bg/page) | Work area 24 top and bottom (`layout/all/paddingVer/workArea/generic`), 16 on the sides (`…/paddingHor/workArea/generic`) |

In code the skeleton is the internal `src/layouts/_LayoutFrame.jsx`, shared by
BasicLayout and the two dashboards.

Never show the side menu and the filters panel at the same time.

## Content group

Four of the six layouts repeat the same block. We call it a **content group**:

- Card (Full, as in Figma and the first screens; this line said Basic before 10/12)
- Header: Headline level 2 (size md) + optional HelperText, and optionally a
  Collapsible trigger ("Show" / "Hide") or a Button on the right, never both
- Body: a slot for a form, a detail (DescriptionList), a Table or Tabs with
  level-3 headings inside
- Optional InlineNotification above the buttons (inside the ButtonBar when
  there is one)
- Optional ButtonBar at the end. A group with only the ButtonBar closes the
  page (the "Actions" card of the Figma screens)

Built in code as **ContentGroup** (`src/organisms/ContentGroup.jsx`, 10/12):
padding 24, header → content → bar 24, title → help 8 (`contentGroup/all/*`).
No component in Figma yet.

## 1 · Basic

For details and forms.

Status (10/12/2026): built in code as **BasicLayout**
(`src/layouts/BasicLayout.jsx`); pending as a component in Figma (today:
frames "Basic - Form" and "Basic - Form Expanded" on page "Basic - 1st trial").
Measures follow "Supplier form · Cards · With errors": groups 24 apart and 16
in from the work area on Desktop (8 below 1024), so the cards line up with the
page title (`layout/basic/*`). `?screen=tabs` in `src/App.jsx` uses it.

- Up to 7 content groups stacked vertically. Keep an eye on performance when
  a page holds many heavy components.
- Typical uses:
  - Detail: content group with DescriptionList + ButtonBar (Edit)
  - Form: content group with fields + ButtonBar (Cancel, Send)
  - Detail with sections: level-2 group with level-3 headings and Tabs inside
  - Long records (a customer file): several collapsible groups, each with its
    own Edit action

## 2 · Filter a report

Narrow down content that is already loaded, usually a report.

- **Filters button** floating at the top right, above the table. Clicking it
  opens the filters panel; while open the button shows its pressed state.
- **Applied filters**: Chips to the left of the button. A report may load
  pre-filtered (for example, pending items of today), and then the chips show
  on load. Chips wrap to a new line; keep them to 2 lines at most.
- **Filters panel**: HelperText + a slot for the filter fields + ButtonBar
  (Clear, Search).
- **Table group**: Headline level 2 + optional Button, rows-per-page
  (InputDropdown) and count ("1–25 of 100"), Table, Pagination.

## 3 · Search for results

Load content on a blank page, for example searching customers by surname.

- On load: the search group is open (fields + ButtonBar Clear, Search) and a
  table skeleton is shown below.
- After searching: the search group collapses by itself and can be opened
  again to search once more. One or more result tables appear, each in its
  own group with title, actions and Pagination.
- Unhappy paths with ErrorAndEmptyState: no results (illustration + message)
  and unexpected error (illustration + message + retry action).

## 4 · Step process

A task split into steps.

- StepIndicatorLarge under the PageTitle.
- One content group per step: Headline level 2 with the step name + HelperText
  + form fields + InlineNotification for errors.
- ButtonBar: Previous (from step 2 on), Cancel, secondary CTA, primary CTA
  (`onPrev`, `cancelLabel`, `secondaryLabel`, `primaryLabel`).
- Navigation rules:
  - A step has to be completed to move to the next one.
  - The user can always go back to a completed step, and move back and
    forth between completed steps (Next appears when going back: `onNext`).
  - The last step sends the form, or sends it to validation (four-eyes) when
    required.

## 5 · Dashboard (Grid)

A start page made of tiles of the same size, each independent of the others.

Status (27/12/2026): **built in Figma and in code** as **DashboardGridLayout**
(`src/layouts/DashboardGridLayout.jsx`). Figma: page "Dashboard",
`Layout · Dashboard (Grid)` (33254:1251): Device = Desktop · Tablet · Mobile,
Side menu = Collapsed · Expanded · None (Desktop only), Show filters (off by
default). Slots `Filters` and `Content`, which holds the `Tiles` grid.

- Optional filters area, full width between the page title and the tiles: the
  fields and buttons that apply to the whole dashboard (`filters`), together in
  one ContentGroup with its ButtonBar (Clear, Apply). A control of one tile
  goes inside that tile.
- 3 columns on Desktop (from 1024), 2 on Tablet (from 768) and 1 on Mobile.
- The tiles of a row have the same height in code: the tallest one decides. In
  Figma each tile hugs its content.
- Gap `layout/dashboard/gap/generic` (→ `layout/gutter`). Side padding
  `layout/dashboard/desktop/paddingHor/generic` on Desktop and
  `layout/dashboard/paddingHor/generic` below, so the tiles line up with the
  page title.
- One topic per tile. Each tile is a ContentGroup (in Figma, a Cards
  filled by hand until that component exists): LinkList
  (shortcuts), BadgeHighlight (status), AmountView or counters.
- If one tile needs more room than the others, the layout is 6, not 5.

## 6 · Dashboard (Main & Related)

One main area to work in, with optional filters and related information.

Status (27/12/2026): **built in Figma and in code** as **DashboardMainLayout**
(`src/layouts/DashboardMainLayout.jsx`). Figma: page "Dashboard",
`Layout · Dashboard (Main & Related)` (33254:3487): the properties of layout 5,
plus Related column = Shown · Hidden.
Slots `Filters`, `Main` and `Related`.

- Desktop: main column 2/3 (optional filters on top + main area), related
  column 1/3 (Cards with related information or shortcuts): three equal
  columns, and Main spans two, so Related is as wide as a tile of layout 5.
  With Related hidden, the main column takes the full width.
- Tablet and Mobile: one column, in the order filters, main, related.
- Exactly one piece in Main. Filters and related can be hidden; the main area
  is always shown.
- These filters are part of the page and only act on the main area. The
  floating filters panel belongs to layout 2.
- Same gap and padding tokens as layout 5.

Layouts 5 and 6 share one guide in Figma, *Layout · Dashboard — How to use &
Accessibility* (33254:3488), with a card for the layout generator.

## 7 · Article / Case study

A long reading page about one piece of work or one topic: a case study, a
project write-up, an article. Only system components; what is new is how they
are placed.

Status (10/12/2026): **template in Figma, not built in code.** Page "Content",
frame and guidance only, no content:

- `Layout · Article / Case study` (33236:1289): Layout = Desktop · Tablet ·
  Mobile; slot Content for sections only.
- `Article · Section` (33235:447): Layout = Text only · Split · Stacked, Media
  position = Right · Left, Media = Single · Pair, Device = Desktop · Stacked.
- `Article · Back bar` (33235:75).
- Guide *How to use & Accessibility* (33238:1161), with a card for the
  layout generator.

### Frame

Top Navigation → Back bar → Hero (Shape) → Content. The layout has no footer:
each site closes the page its own way.

| Area | Piece | Rules |
|---|---|---|
| Top bar | TopNavigation | Desktop on ≥ 1024, Collapsed below |
| Back bar | Link Small, icon left: "Back to …" (the list the page came from) | Absolute, right under the navigation (y = its height), over the Hero, so the Hero shape always touches the menu. Padding `layout/margin` on the sides and `spacing/xl` on top. In the DOM it comes before the Hero |
| Header | Hero, variant shape | See *Header* |
| Content | Sections stacked | Padding `layout/margin` (sides) and `layout/section` (top and bottom), width up to `layout/maxWidth`; `layout/section` between sections (48 · 64 · 80) |

### Header

- Eyebrow = the type of page ("Case study", "Project", "Article").
- Title = the page h1. Content = Paragraph 24 (the introduction).
- Shape Media = the illustration of the work (the same file as its Media Card,
  made on the Shape Media templates). Never an image with text to read.
- Backdrop of the shape by type of page: one backdrop colour per type
  (e.g. primary for case studies, secondary for other projects), the same on
  every page of that type.
- Actions = an optional Logo (the client or organisation of the work), alone,
  no buttons. No client → no actions.

### At a glance

Portfolio content, not part of the template (gap 8): the template only places
sections. Kept here as the pattern the portfolio uses.

- Headline lg (h2) + the key facts of the work (for example: role, team,
  timeline, tools, outcome).
- Facts in 3 columns on Desktop (384 each, gap `layout/gutter`), 2 on Tablet,
  1 on Mobile; rows gap 24.
- Each fact: label in Text 14 Bold Secondary + value in Paragraph 16 (it may
  wrap to two lines). In code it is a `<dl>`: label `<dt>`, value `<dd>`.

### Sections

- Section = Headline xl (h2) + body, gap `spacing/2xl` (24).
- Body text: Paragraph 20, paragraphs 24 apart; bold only for the lead-in of
  a point.
- Text columns that take the page are capped at `layout/textMaxWidth` (800,
  about 70 characters with Paragraph 20). Columns of 592 next to a figure use
  the column width.

**Patterns.** Named by where the figure sits next to the text, which is in
every pattern. Two families: **Split** (text and figure side by side, two
columns of 592 with gutter 32 inside 1216) and **Stacked** (text on top at
`layout/textMaxWidth`, figures below). Media position uses the same words as
`mediaPosition` in Hero and ContentBlock.

| Pattern | Figma properties | Desktop | Stacked (< 1024) |
|---|---|---|---|
| **Text only** | Layout = Text only | One column at `layout/textMaxWidth` | Same, full width |
| **Split · Media right** | Layout = Split, Media position = Right | Text 592 · figure 592, tops aligned | Text, then figure |
| **Split · Media left** | Layout = Split, Media position = Left | Figure 592 · text 592, tops aligned | Text, then figure |
| **Stacked · Media full width** | Layout = Stacked, Media = Single | Text at `layout/textMaxWidth`, figure 1216 below | Text, then figure |
| **Stacked · Media pair** | Layout = Stacked, Media = Pair | Text at `layout/textMaxWidth`, figures 592 + 592 below | Text, then the two figures stacked |

Split · Media right and Split · Media left are two patterns on purpose: they
alternate down the page so content pages don't all look the same. In Stacked
there is one column and the text always comes before the figure.

Layer names: in the design system the section layer takes the pattern name
(`Section · Split · Media left`); on a real page it takes the name of its
content (`Section · Our approach`).

### Figure

- Image 16:9, fit contain, with caption: title in bold + line break +
  description in regular (`caption={<><strong>Title</strong><br />Description</>}`).
- Sizes: 592 × 333 (Split, Stacked · Media pair) · 1216 × 684 (Stacked · Media full width). Export at 2×: 1184 × 666 and
  2432 × 1368 (Image → Images).
- A screenshot whose text must be read goes full width (Stacked · Media full width). alt says what the
  figure shows; the caption is not the alt.
- No logos as figures (Logo) and no images in shapes (Shape Media is only for
  the Hero).

### Prompt outline for the agent

1. TopNavigation, Back bar (Link "Back to …"), Hero shape (eyebrow = type,
   h1, Paragraph 24, Shape Media with the work's illustration, optional Logo
   in actions). No footer: the site adds its own.
2. At a glance: Headline lg + `<dl>` of facts, 3 / 2 / 1 columns.
3. One section per topic: Headline xl h2 + Paragraph 20; choose Text only, Split
   (Media right / left, alternating) or Stacked (Media full width / pair) by
   the figures available.
4. Stop and ask when a figure doesn't have 16:9, an image has text to read
   and isn't full width, a logo has a white background or margins, or a video
   has no `.vtt`.

## Gaps

| # | Gap | Proposal |
|---|---|---|
| 1 | Filters: button with pressed state, applied-chips area, floating panel | New organism; reuse `_floating` (`useFlip`) and `_popoverDismiss` |
| 2 | Content group, repeated in 4 layouts | **Closed (10/12) in code:** `ContentGroup` organism. Pending as a Figma component |
| 3 | Table header: rows per page + count | Part of a table container organism, or a prop of Table |
| 4 | Loading skeleton for tables | New atom (Skeleton) |
| 5 | Layout grids: Basic stack, 3-column grid, 2/3 + 1/3 | **Closed (10/12):** templates in code, one per layout in `src/layouts/` (`BasicLayout` first). The 3-column grid and 2/3 + 1/3, in Figma (26/12) and in code (27/12): `DashboardGridLayout`, `DashboardMainLayout` |
| 6 | PageTitle has no description prop | **Closed (10/12) in code:** `description`, one line with an ellipsis. Pending in the Figma component |
| 7 | Article: Back bar over the Hero (absolute under TopNavigation) | **Resolved in Figma (10/12):** `Article · Back bar` (33235:75). Pending in code |
| 8 | Article: facts grid "At a glance" (3 / 2 / 1 columns, label + value) | **Out of the system (10/12):** portfolio content, not part of the template |
| 9 | Article: section patterns (Text only, Split, Stacked) and the figure pair | **Resolved in Figma (10/12):** `Article · Section` (33235:447). Pending in code (a template in `src/layouts/`, as decided in gap 5) |
| 10 | Article: DOM order of Split · Media left | Figma draws the figure first on Desktop and the text first in Stacked. Decide for code: figure first in the DOM (Stacked then needs CSS order to put text first) or text first (Desktop mirrors with CSS). Either way, reading order must match one of the two visual orders |
| 11 | Article: headline levels | At a glance uses Headline lg and sections Headline xl, both h2: confirm the size difference is intended |
