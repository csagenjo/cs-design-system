# Figma twins of the layout pieces

Input for **Phase 1**: build in Figma (file `QiWDJdMPB5pfY3vHy9CqZv`) the
components that exist today only in code. For each piece: properties, slots,
nested instances, auto layout, tokens and measures, in Figma terms, plus the
mapping to the React props (for Code Connect).

| Piece | Code | Figma today | Figma to build |
|---|---|---|---|
| ContentGroup | `src/organisms/ContentGroup.jsx` v1 | A `Cards` instance filled by hand in each screen ("Supplier form · Cards", 32924:574) | Component set **Content Group** |
| BasicLayout | `src/layouts/BasicLayout.jsx` v1 | Frames "Basic - Form" (32918:31176) and "Basic - Form Expanded" (32918:32347), page "Basic - 1st trial" | Template **Layout · Basic**, next to `Layout · Article / Case study` |
| PageTitle `description` | `src/organisms/PageTitle.jsx` v2.1 | No layer | Layer **Description** in `Page Title` |

Measures are Desktop (1440) unless a row says otherwise. All values come from
variables; no loose numbers.

---

## 1 · Content Group

### Structure (auto layout)

```
Content Group                      vertical · padding 24 · gap 24 · width Fill · height Hug
├─ Cards (instance, Variant=Full)  absolute, constraints Left & Right / Top & Bottom: background
├─ Header                          horizontal · gap 16 · align Top · width Fill
│  ├─ Heading                      vertical · gap 8 · padding left/right 4 · width Fill
│  │  ├─ Title (Headline, Size=md)       annotation: h2
│  │  └─ Section help (Helper, State=Generic)
│  ├─ Collapsible (instance)       labels "Show" / "Hide" · locked
│  └─ Action (Button instance)     Type=Accent, Variant=Tertiary, Size=Medium · locked, label and icon editable
├─ Content (slot)                  width Fill · no padding, no gap (what goes inside sets them)
├─ Notification (Inline Notification instance, Borderless)   only when there is no Button Bar
└─ Button Bar (instance)           width Fill · its own Show… properties stay available
```

Why the Card is a background and not the parent: Figma doesn't let a component
expose booleans or texts of layers inside another instance's slot, and a slot
inside a nested instance freezes when a property changes (same lesson as Media
Card, 18/11). So Cards goes absolute behind the content, as in Media Card.

### Properties

| Property | Type | Values | Default | Code |
|---|---|---|---|---|
| Trailing | Variant | None · Collapsible · Button | None | `collapsible` / `action` (never both: a variant makes the rule impossible to break) |
| State | Variant | Expanded · Collapsed | Expanded | `expanded` / `defaultExpanded`. Collapsed exists only with Trailing=Collapsible: it hides Content, Notification and Button Bar |
| Surface | Variant | Card · None | Card | `surface` (`'card'` · `'none'`). None hides the Cards background |
| Show header | Boolean | | true | `title` present or not. Off = actions-only group (the "Actions" card) |
| Title | Text | | "Section title" | `title` |
| Show help | Boolean | | true | `helperText` present or not |
| Help | Text | | "Short help for the section." | `helperText` |
| Show notification | Boolean | | false | `notification` without `buttonBar` |
| Show button bar | Boolean | | false | `buttonBar` |
| Content | Slot | Preferred: Row/Cell frames, inputs, Description List, Table, Tabs | | `children` |
| Action | Instance (exposed) | Button | | `action.label`, `action.icon` |
| Button Bar | Instance (exposed) | Button Bar | | `buttonBar` props (Variant, Show…) · its Show Notification = `notification` with a bar |

Valid variants: Trailing None · Collapsible (Expanded, Collapsed) · Button, ×
Surface Card · None = **8 variants**.

### Tokens (collection Component)

| Variable | Alias | Value | CSS |
|---|---|---|---|
| `contentGroup/all/padding/generic` | `spacing/2xl` | 24 | `--ds-content-group-padding-generic` |
| `contentGroup/all/gap/generic` | `spacing/2xl` | 24 | `--ds-content-group-gap-generic` |
| `contentGroup/all/gap/header/generic` | `spacing/md` | 8 | `--ds-content-group-gap-header-generic` |
| `contentGroup/all/paddingHor/header/generic` | `spacing/xs` | 4 | `--ds-content-group-padding-hor-header-generic` |
| `contentGroup/all/gap/action/generic` | `spacing/xl` | 16 | `--ds-content-group-gap-action-generic` |

The background is the Cards one (`cards/all/bg/generic`); no colour token of
its own.

### Measures (Desktop, collapsed menu)

- Width 1304 with the menu collapsed (work area 1368 − 2 × 16 of the work area − 2 × 16 of the Content slot); header text at 28 from the card edge (24 + 4).
- Header with help: 72 high (Headline md 40 + 8 + Helper 24). With Collapsible or Button: 48 high on the right (40 + focus area 2 × 4), aligned Top.
- Actions-only group: 24 + Button Bar (48 + 2 × 4 focus area = 56; with notification +16 + 40) + 24.

### Description for the component

> The block that layouts 1–4 repeat: a Card Full with a header (Headline h2 + Section help, and on the right Show/Hide or one Button, never both), a free Content slot and an optional Button Bar. Collapsed hides Content, notification and Button Bar. Without header: the actions-only group that closes a page. Not Content Block (that one is editorial). Code: src/organisms/ContentGroup.jsx

### Frame *Content Group — How to use & Accessibility*

From `docs/component-inventory.md` → ContentGroup. Annotations: the title is
h2; Show/Hide has `aria-expanded`.

---

## 2 · Layout · Basic (template)

Same family as `Layout · Article / Case study` (page "Content"): a template
with frame and slot only, no content.

### Structure (auto layout)

```
Layout · Basic                     vertical · fill layout/all/bg/generic · width 1440 / 800 / 375 · height Hug (min 900)
├─ Top Navigation (instance)       width Fill (not fixed 1280) · Desktop on Desktop, Collapsed on Tablet / Mobile
└─ Body                            horizontal · align Top · width Fill
   ├─ Sidebar Menu (instance)      Desktop only · width 72 collapsed / 240 open · height Fill
   └─ Work area                    vertical · padding 24 top/bottom, 16 left/right · width Fill
      ├─ Page Title (instance)     width Fill · Device follows the variant · Nav=Breadcrumb on Desktop
      └─ Content (slot)            vertical · gap 24 · padding left/right 16 (Desktop) / 8 (Tablet, Mobile) · width Fill
```

The side menu is **Sidebar Menu** (which nests Drawer), not a bare Drawer as in
the trial frames. The section help of each group is the **Helper** component.

### Properties

| Property | Type | Values | Default | Code |
|---|---|---|---|---|
| Device | Variant | Desktop · Tablet · Mobile | Desktop | CSS at 1024 (not a prop) |
| Side menu | Variant | Collapsed · Expanded · None | Collapsed | `sidebar` present or not; `sidebar.collapsed`. Desktop only: on Tablet / Mobile it lives in the Top Navigation panel |
| Show description | Boolean | | false | `pageTitle.description` (needs the Description layer of Page Title, section 3) |
| Top Navigation | Instance (exposed) | | | `topNavigation` |
| Page Title | Instance (exposed) | | | `pageTitle` (title, breadcrumb, actions) |
| Sidebar Menu | Instance (exposed) | | | `sidebar` (title, items) |
| Content | Slot | Preferred instances: **Content Group** only | | `children` (1–7) |

Valid variants: Desktop × (Collapsed · Expanded · None) + Tablet + Mobile =
**5 variants**.

Rules for the description of the template:
- Up to 7 Content Groups in Content.
- Never Side menu and a filters panel at the same time (Basic has none).
- With the menu Expanded, the work area gets narrower; nothing goes under the menu.

### Tokens (collection Component)

| Variable | Alias | Value | CSS |
|---|---|---|---|
| `layout/all/bg/generic` | `bg/page` (Mode) | #FAFBFB light | `--ds-layout-bg-generic` |
| `layout/all/paddingVer/workArea/generic` | `spacing/2xl` | 24 | `--ds-layout-padding-ver-work-area-generic` |
| `layout/all/paddingHor/workArea/generic` | `spacing/xl` | 16 | `--ds-layout-padding-hor-work-area-generic` |
| `layout/basic/gap/generic` | `spacing/2xl` | 24 | `--ds-layout-basic-gap-generic` |
| `layout/basic/paddingHor/generic` | `spacing/md` | 8 | `--ds-layout-basic-padding-hor-generic` (Tablet, Mobile) |
| `layout/basic/desktop/paddingHor/generic` | `spacing/xl` | 16 | `--ds-layout-basic-desktop-padding-hor-generic` |

`layout/all/*` is shared by layouts 1–6; `layout/basic/*` is Basic only. The
names don't collide with the Device `layout/margin|gutter|…` (different
collection; in CSS `-all-` / `-basic-` keep them apart). The two `paddingHor`
of the content slot equal the Page Title padding (8 compact, 16 desktop), so
cards and title line up.

### Measures (Desktop 1440)

| Part | Collapsed menu | Expanded menu |
|---|---|---|
| Sidebar Menu | x 0, w 72 | x 0, w 240 |
| Work area | x 72, w 1368 | x 240, w 1200 |
| Page Title | x 88, w 1336 (title text at x 104) | x 256, w 1168 |
| Content slot | x 88, w 1336 | x 256, w 1168 |
| Content Group | x 104, w 1304 | x 272, w 1136 |

Top Navigation 56 high. Page Title with breadcrumb 152 (Desktop). Measured in
code at 1440 (`?screen=tabs`, 10/12): every row of the table matches.

Known difference, from before this work: in code the Sidebar Menu is as tall
as its content (85 collapsed), not the full height of the page as the trial
frames draw it. Decide in Phase 1 which one is right and align the other.

### What changes from the trial frames

| Trial frames ("Basic - Form") | Template |
|---|---|
| Content gap 10 | 24 (`layout/basic/gap/generic`, 8-grid) |
| Content padding 24, card 8 px off the title | 16, card edge = title edge |
| Card fixed height 772, Button Bar absolute on top of it | Hug; Button Bar inside a Content Group |
| Top Navigation fixed 1280 | Fill |
| Bare Drawer, fixed height 968 | Sidebar Menu, height Fill |
| Background `bg/page` | `layout/all/bg/generic` |

---

## 3 · Page Title · Description

| Item | Value |
|---|---|
| Layer | `Description`: Paragraph 16, Color=Subtle, inside a new `Heading` frame (vertical, gap `pageTitle/all/gap/description/generic` = `spacing/none`) that holds Headline text + Description |
| Properties | Show description (Boolean, default false) · Description (Text) |
| Text | Width Fill, Truncate text, Max lines 1 |
| Devices | All 15 variants (Mobile, Tablet, Desktop) |
| Code | `description` |

---

## 4 · Code Connect (pass B)

| Figma | React |
|---|---|
| Content Group · Trailing=Collapsible, State | `<ContentGroup collapsible defaultExpanded={State === 'Expanded'}>` |
| Content Group · Trailing=Button, Action | `<ContentGroup action={{ label, icon }}>` |
| Content Group · Show header=false | `<ContentGroup buttonBar={…} />` |
| Content Group · Surface=None | `surface="none"` |
| Layout · Basic · Side menu=None | `sidebar` left out |
| Page Title · Show description | `description` |

Every description ends with its code path, as the other components do
(that is what the connector reads today, `docs/pipeline-figma-mcp.md`).
