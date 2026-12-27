# Component index

One line per component, for choosing. An agent reads this first, picks the
pieces, and then reads only their full entry in `docs/component-inventory.md`
(props, sizing, accessibility). Pieces marked *internal* are not used on their
own.

Imports: atoms from `src/components/{Name}`, organisms from `src/organisms/{Name}`, page templates from `src/layouts/{Name}`.
Or from the package: `import { Button } from 'cs-design-system'` (`src/index.js`, regenerated with `npm run index`). Screen-reader texts are in English and passed by prop.

Media (Image, Video, ShapeMedia, Hero, MediaCard, ContentBlock, ErrorAndEmptyState, TopNavigation Featured): each entry in the inventory has an **Images** section. Stop and ask, never crop or invent, when: an image with readable text would go in a shape or a small frame · the image doesn't have the frame's ratio · a logo has a white background or empty margins · a video has no `.vtt`.

## Actions

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Button | Text button, Accent or Default, Primary / Secondary / Tertiary, 3 sizes; with `href` it is a link that looks like a button | Any action with a label · a prominent link (Download CV) | Links inside text (Link) · icon only (IconButton) |
| IconButton | Round icon-only button | Compact actions with a clear icon and an `ariaLabel` | Actions that need words to be understood (Button) |
| ButtonBar | Row of 1–3 buttons at the end of a form or dialog | Primary + secondary actions of a form | A toolbar inside a table (CellActions) |

## Forms

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| InputText | Text field with label, help and error | Free text, one line | Choosing from a list (InputDropdown, Combobox) |
| InputDropdown | Field that opens a Selector list | One value from a short list | Long lists to search (Combobox) |
| InputDate | Date field DD/MM/YYYY | A single date typed by the user | — |
| InputStepper | Number field with − / + buttons | Small quantities | Money (InputAmount) |
| InputTelephone | Prefix button + number | Phone numbers; opens CountryPicker | — |
| InputAmount | Currency button + amount | Money; opens CurrencyPicker | Showing an amount read-only (AmountView) |
| Combobox | Text field that filters a list (one value or chips) | Searching a long list | Short lists (InputDropdown) |
| InputCombobox | The field part of Combobox | *Internal* — use Combobox | — |
| CountryPicker | Floating list of countries with flag | Changing the phone prefix | Any other list (Combobox) |
| CurrencyPicker | Floating list of currencies | Changing the currency of an amount | Any other list (Combobox) |
| Selector | Field-like row that opens a list of options | Choosing one or several items with description | Plain short lists (InputDropdown) |
| SelectorInvoker · SelectorListItem | The field and the rows of Selector | Building a Selector panel | — |
| AccountSelector | Selector for bank accounts (name, number, balance) | Choosing an account | Other items (Selector) |
| AccountSelectorInvoker · AccountSelectorListItem | The field and the rows of AccountSelector | Building an account panel | — |
| Checkbox | Check with label; the whole row is the control | Several independent yes/no choices | Settings applied immediately (Switch) |
| CheckboxGroup | Question + checkboxes with group help and error | Any set of checkboxes in a form | — |
| Radio | Radio with label; the whole row is the control | One of several options (inside RadioGroup) | Changing a view (SegmentedControl) |
| RadioGroup | Question + radios with group help and error | One choice among 2–6 options in a form | More than ~6 options (InputDropdown) |
| Switch | On/off toggle applied immediately | Settings that take effect at once | Form answers submitted later (Checkbox) |
| Chip | Small pill: filter, choice or input tag | Active filters and tags | Primary actions (Button) |
| SegmentedControl | 2–5 pills, one selected | Switching a view (Day · Week · Month) | Form values (RadioGroup) · panels of content (Tabs) |
| Slider | Drag one value on a track | Approximate values (volume, opacity) | Exact numbers (InputStepper, InputAmount) |
| RangeSlider | Two knobs for min and max | Ranges (price) | Exact numbers (two inputs) |
| SteppedSlider | Slider with fixed stops | One of a few steps | — |
| FieldLabel · HelperText · ValidationMessage | Label, help text and error under a field | Building custom fields | — (inputs already include them) |
| FileUpload | Drop zone + file list | Uploading files | — |
| FileSelector · DropZone · DocumentItem · LabelDescription | Parts of FileUpload | Custom upload layouts | — |

## Data

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Table | Data table with sort, selection and states | Lists of records to compare by columns | Few fields of one record (DescriptionList) |
| TableRow · CellHeader · CellData · CellMore · CellActions | Rows and cells of Table | Building a Table | — |
| ListView | Interactive row with title, description, icon, control | Lists of items to open or select | Static bullet text (List) |
| DescriptionList | Label–value pairs, with optional section title | Details of one record | Comparing many records (Table) |
| AmountView | Formatted amount with currency, highlight and sign | Showing money read-only | Typing money (InputAmount) |
| List | Bullet, numbered or check list | Short scannable text | Interactive rows (ListView) |
| Card | Surface that groups content (Basic elevated, Full flat) | Grouping a block on a page | Lists of rows (ListView) |
| Image | Picture at a fixed ratio (1:1, 3:2, 4:3, 16:9), optional caption (plain text or bold title + description); fit cover (photos) or contain (screenshots, diagrams); `expandable` adds Enlarge and a full-screen view (not with circle). File at the frame's ratio, 2× its largest size | Photos, illustrations, screenshots, case-study figures; expandable for figures with readable detail | Logos (Logo) · images in a shape (ShapeMedia) · icons (Icon) |
| Logo | Company logo, no frame or background: height 40 (wordmark, wider than 1.5:1) or 56 (symbol), width auto; `alt` required | The client of a case study (Hero actions), a company in a gallery of projects | Decorative images (Image, ShapeMedia) · the name alone (Text) |
| Video | Video at a fixed ratio (16:9 / 4:3 / 9:16) with a poster; fit contain or cover; `playback` click (default: Play, `.vtt` always, no autoplay) or autoplay-loop (short silent animation, muted loop, always a visible Pause — WCAG 2.2.2; reduced motion → poster only — 2.3.3; no flashing over 3 per second — 2.3.1). MP4 H.264 recorded at the frame's ratio, poster with a free centre | Short clips: tours, how-tos (readable UI only full width, 16:9 contain); autoplay-loop only for short silent animations told in text too | A still picture (Image) · anything with sound on autoplay |
| ShapeMedia | Photo inside a shape with a coloured backdrop. Templates: Blob / Pill 1184 × 1040, Pill pop out 1326 × 1164 (cut-outs only), safe areas in px and %; no readable text | Inside Hero/ContentBlock, or a cut-out photo on its own | A plain framed photo (Image) · images with text (Image figure) |
| Divider | Hairline between groups | Separating blocks | Spacing alone is enough |
| CountryFlag | Real flag, one size | Next to a country name or prefix | Decoration |

## Feedback

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Snackbar | Temporary message at the bottom, optional action | Confirming an action ("Saved") | Errors that must stay (InlineNotification) |
| InlineNotification | Message inside the page: info, success, warning, error | Persistent messages about a section | A blocking decision (Dialog) |
| Tooltip | Small bubble on hover / focus | A short hint about a control | Content with actions (PopoverSheet) |
| LoadingSpinner | Spinning indicator | Loading of unknown length | Progress you can measure (ProgressBar) |
| ProgressBar | Bar with percentage, label and help | Measurable progress | Unknown length (LoadingSpinner) |
| BadgeNotification | Counter dot or number | Unread counts | Status (BadgeHighlight) |
| BadgeHighlight | Status label with icon and tooltip | Status of a record | Counts (BadgeNotification) |

## Navigation

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| TopNavigation | Page header with tabs, mega-menu and an optional action · Featured images 16:9 428 × 240 or 1:1 240 × 240, no text | The top bar of a back-office tool or a website | Navigation inside a page (Tabs) |
| SidebarMenu | Collapsible side menu | Section navigation in a back-office app | — |
| BottomNavigation | Bar of 3–5 destinations (icon, label, badge) at the bottom of a phone screen | Main destinations on phone layouts | Tablet/desktop (TopNavigation, SidebarMenu) · sections of a page (Tabs) |
| BottomNavigationItem | One destination of BottomNavigation | Building a BottomNavigation | — |
| PageTitle | Page heading with back link and actions | The title of every page (level 1) | Section titles (Headline) |
| Hero | Opening block: eyebrow, h1, introduction and an image (photo in shape, or background image with scrim) · Shape: image follows ShapeMedia · Cover: one 2560 × 1168 photo, subject in x 1248–1645, y 48–584, no text or logos (`image.position` to move the crop) · Actions can hold a Logo | The top of a landing page, product page or campaign | The header of a back-office page (PageTitle) |
| ContentBlock | Page section: h2, text and a photo in a shape · image follows ShapeMedia (same templates) | A feature or topic of a landing page; repeats on the page | The opening block (Hero) |
| MediaCard | Card with title, subtitle, description, one link and an image panel · image 4:3 Contain, file 928 × 696, never a logo | Product, service or feature lists | A card without a link (Card) |
| Footer | Closing block: contact links, optional action, note and wave | The bottom of every page of a website | Form or dialog actions (ButtonBar) |
| Tabs | Tabs with panels | Switching between panels of one page | Changing a view filter (SegmentedControl) |
| TabItem · TabPanel | Parts of Tabs | Custom tab layouts | — |
| Link | Text link (or button-looking text without href) | Going to another page or inline actions | Main actions (Button) |
| LinkList | Titled list of links | Groups of related links | — |
| CTALink | Prominent link with arrow | One call to action in content | Form actions (Button) |
| Pagination | Page numbers with arrows | Lists split into pages | Steps of a process (StepIndicator) |

## Steps

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| StepIndicatorLarge | Horizontal steps of a process | Wizard header on wide screens | — |
| StepIndicatorSmall | "Step X of Y" with the current step | Wizard header on narrow screens | — |
| StepNavigator · SubstepNavigator | Vertical list of chapters and sub-steps | Long processes with sections | Short wizards (StepIndicator) |
| Node · StepHor · StepVer | Step circle and connectors | *Internal* — use the components above | — |

## Content

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Headline | Heading h1–h6, 6 responsive sizes + display (the h1 of a Hero) | Page and section titles | Titles of rows and lists (SectionHeader) |
| Paragraph | Running text that wraps (14 · 16 · 20 · 24) | Introductions, case-study text, explanations | One-line labels (Text, DescriptionText) |
| SectionHeader | Title of a group (16 / 19) | Titles inside ListView, Selector, DescriptionList | The page title (PageTitle / Headline) |
| Text | Short emphasised label, optional chevron | Description slot of a row | Clickable text (Link) |
| DescriptionText | Secondary text under a title | One line that explains a title | Icon + value (DetailText) |
| DetailText | Icon + short value | Phone, account number, date under a title | Sentences (DescriptionText) |

## Overlays

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Dialog | Modal with title, content and buttons | Decisions or forms that block the page | Non-blocking info (PopoverSheet) |
| DialogSimple | Short modal message with one or two buttons | Confirmations | — |
| ErrorAndEmptyState | Illustration + message + action · Image 1:1, file 240 × 240, one centred illustration, no text | Empty lists and errors filling a page area | Small messages (InlineNotification) |
| Scrim | Dark layer behind a modal | *Internal* — Dialog and Drawer add it | — |
| PopoverSheet | Floating card attached to a button | Extra detail or 1–3 actions about one element | Blocking decisions (Dialog) · hints (Tooltip) |
| BottomSheet | Modal panel from the bottom of a phone screen, with Content and Footer slots | One short task on mobile: sort, filter, pick an option | Tablet/desktop (Dialog, PopoverSheet) · blocking decisions (Dialog) |

## Page structure and layout

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Accordion · AccordionGroup | Sections that open one by one | Long pages split into sections | One block that grows (Collapsible) |
| Collapsible · CollapsibleIconButton | Expand / Collapse trigger | Showing more of one block in place | Several sections (AccordionGroup) |
| Drawer | Side or top panel that collapses | Secondary panels and the sidebar | Modals (Dialog) |
| ContentGroup | Card with a header (h2 + help, Show/Hide or one Button), a content slot and an optional notification + ButtonBar | Each block of a back-office page: a form section, a detail, a table group, the closing actions | Editorial sections of a content page (ContentBlock) · a raised panel without header (Card) · sections that open one at a time (AccordionGroup) |
| BasicLayout *(template)* | Page frame of layout 1 · Basic: TopNavigation, collapsed SidebarMenu, PageTitle and a stack of up to 7 content groups | Details and forms in a back-office app | Dashboards (DashboardGridLayout, DashboardMainLayout) · reports with a filters panel, searches and step processes (layouts 2–4, not built yet) · content pages (layout 7) |
| DashboardGridLayout *(template)* | Page frame of layout 5 · Dashboard (Grid): the same skeleton, an optional area for the filters and buttons of the whole dashboard, and a grid of equal tiles (3 / 2 / 1 columns) | A start page or overview with several topics of the same weight | One topic that needs more room than the rest (DashboardMainLayout) · details and forms (BasicLayout) |
| DashboardMainLayout *(template)* | Page frame of layout 6 · Dashboard (Main & Related): the same skeleton, one main area with optional filters on top, and an optional related column (1/3) | One table or list to work with, and context around it | Several topics of the same weight (DashboardGridLayout) · details and forms (BasicLayout) · a report with a floating filters panel (layout 2) |

## Foundations

| Component | What it is | Use it for | Not for (use instead) |
|---|---|---|---|
| Icon | Every Lucide icon, sizes 16–64, stroke 2 | Icons anywhere | Drawing local icons |
| VisuallyHidden | Text only for screen readers | Extra context for assistive tech | Hiding content from everyone |
| LiveRegion · `announce` | Region that announces changes | Errors and results that appear without focus | — |
