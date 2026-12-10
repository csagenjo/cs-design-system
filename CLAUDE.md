# CLAUDE.md — CS Design System

Librería personal de componentes React, basada en Sistema Origen y limpia de IP.
Figma es la fuente de verdad. Caso de uso: La Plataforma (back-office).
Repo: https://github.com/csagenjo/cs-design-system · Figma fileKey `QiWDJdMPB5pfY3vHy9CqZv`

**Dónde está el resto**
- `docs/component-index.md` — una línea por componente para elegir (el agente lo lee primero)
- `docs/component-inventory.md` — cómo usar cada componente y su accesibilidad (diseño, React, agentes)
- `docs/component-notes.md` — detalle y decisiones por componente
- `docs/pipeline-figma-mcp.md` — pasadas del pipeline Figma MCP → código (paso 4)
- `docs/screen-brief.md` — plantilla de brief para pedir una pantalla de Figma en código
- `docs/layouts.md` — los 7 layouts de página (base del agente de layouts, paso 5)
- `docs/figma-twin-layouts.md` — cómo serán en Figma ContentGroup y BasicLayout (entrada de la Fase 1)
- `docs/token-architecture.md` · `docs/architecture.md` — tokens y arquitectura completas
- `docs/accessibility-audit.md` — auditoría WCAG 2.2 AA y plan A11y
- `docs/tech-debt.md` — deuda abierta · `docs/changelog.md` — historia (sprints, deuda resuelta)

## 1. Aliases — usar SIEMPRE

Nunca nombres reales: **La Empresa** (organización de origen) · **Sistema Origen** (design system de referencia) · **La Plataforma** (back-office de caso de uso) · **UIKit Plataforma** (su UIKit).

## 2. Stack y estructura

Node.js v24 · Vite · React 19 · lucide-react · `npm run dev` (http://localhost:5173) · `npm run build` · `npm run a11y` · `npm run tokens:check`

```
src/components/   Capa 1: átomos puros (solo tokens --ds-{componente}-*)
src/organisms/    Capa 2: UIKit Plataforma (compone átomos)
src/layouts/      Capa 3: plantillas de página (solo marco y huecos, compone organismos)
src/tokens.css    fuente de verdad CSS (Component → var() de Mode)
src/foundations.css  movimiento reducido y colores forzados — importar siempre con tokens.css
src/__a11y/       galería con todas las piezas y variantes (escaneo axe, light + dark)
src/App.jsx       banco de pruebas (se sobrescribe)
tokens/           exports de Figma: Base/ Theme/ Mode/ Component/ Device/
```

## 3. Tokens — 5 capas

`Base → Theme → Mode (light/dark) → Component → Device (Mobile/Tablet/Desktop)`

- **Color: Component → Mode → Theme → Base, sin saltar capas** (rompe dark y multi-tema). JSX usa solo `--ds-{componente}-*`; los bloques de componente de `tokens.css` usan `var()` de Mode.
- **Tipografía: excepción.** No cambia con Theme ni Mode, así que se consume directa de Device (`fontSize/*`, `fontWeight/*`, `lineHeight/*`).
- **Spacing:** `spacing/*` fijo en los 3 devices; solo `layout/margin|gutter` es responsive; `spacing/none` (0) para huecos que ya cubre el line-height.
- **Rejilla de 8 estricta (13/11).** El tamaño exterior de todo componente, área de foco incluida, y todos los line-heights son múltiplos de 8. Un padding interno puede no serlo (2, 4, 20) si el exterior cuadra. Excepciones: tamaños de icono de Lucide (16/20), Divider (1), puntero de Popover y frames de móvil de documentación.
- **Nombres de Component tokens: la propiedad primero.** `componente/variante/propiedad/elemento/estado` (`tabs/all/fg/icon/error`); `root` no se escribe, la variante (`all`) y el estado (`generic`) siempre. En CSS, `--ds-{componente}-[variante-]{propiedad}-{elemento}-{estado}` (`--ds-tabs-fg-icon-error`), sin `all`, `common` ni `root`. Detalle en `token-architecture.md`.
- **Nombres:** color de icono por el contraste que resuelve (`on-color`, `on-outline-default`), nunca por la Variant de origen. Eje de color entre variantes = `default` (sin marca) / `secondary` (con marca), nunca `primary`; `generic` solo si el valor es igual en todas las variantes.
- **Temas:** Retail en `:root`; Youth con `<html data-theme="youth">` (primary↔secondary al mismo paso, el resto igual). Galería: `?theme=youth&mode=dark`.
- **Icono sobre superficie de color:** `fg/icon/onColor` (blanco en los dos modos), nunca `fg/icon/inverse` (pasa a negro en dark).
- **Exportar tokens:** Carol exporta a `~/Downloads/DDMMAAAA/` (zip, el último del día). Al oír "exportados": pedir acceso a `~/Downloads`, descomprimir en `tokens/<Colección>/` de la rama, revisar el diff por nombre de token (el orden de Figma cambia), pasar `npm run tokens:check` (alias que resuelven, 0 valores sin enlace, 0 saltos de capa fuera de `tokens/layer-exceptions.json`) y subirlo a la PR. Nunca tocar el repo de su Mac. Export nativo de Figma (Variables → Export modes, DTCG), no Tokens Studio: el hex de `$value` es el valor resuelto; el enlace real va en `aliasData`.

## 4. Reglas de componente

- **Foco.** Un color para todo el sistema (`borderColor/focus-outer`, contraste ≥ 3:1) + hueco `focus-inner`, 2 + 2 px. Controles sueltos (Button, IconButton, Checkbox, Radio, Switch, Chip, inputs): anillo por fuera del control y dentro de un **área de foco de 4 px** del propio componente (`…/padding/focusArea/generic`; `margin` o `padding` en código, en todos los estados; `fullWidth` la descuenta). Filas apiladas (ListView, SelectorListItem, celdas): anillo doble por dentro. Figma: rects `Focus inner` / `Focus outer` en todas las variantes, ocultos salvo en Focus.
- **Hover, tres familias.** Azul (`bg/hover-primary`) en filas y opciones que son la superficie (Checkbox, Radio, Selector, ListView, Tabs, Steps, Slider, filas de tabla). Velo (`opacity/hover`, negro 10 % / blanco 10 % en dark) en controles que van encima de cualquier fondo (Button, IconButton, Chip, Link, CTALink, botones de InputStepper). Borde en las cajas de texto (Text, Dropdown, Date, Stepper, Telephone, Amount): solo el borde pasa a `borderColor/emphasis` y el fondo sigue en `bg/default`, para no confundirse con "seleccionado" ni bajar el contraste del texto. Pressed = opacidad (Tabs: gris). Disabled por tokens, nunca opacidad.
- **Inputs.** Caja común en `_inputBase.js` (Text, Dropdown, Date, Stepper, Telephone, Amount) con los estados de Figma (Initial, Enabled, Hover, Focus, Error, Read-only, Disabled). Lo repetido entre inputs va a `Input/InputCommon`. Label → ayuda 0 y campo → error 0 (el line-height de 24 ya deja el aire), ayuda → campo 8. El campo mide 56: en código el padding vertical descuenta el borde (`--ds-input-padding-ver-inner`), porque en Figma el borde va por dentro. Label, ayuda y error son átomos con tokens propios (`FieldLabel`, `HelperText`, `ValidationMessage`), sin margen exterior: el espacio lo pone el padre. Asterisco de obligatorio solo en la label o en la leyenda del grupo.
- **Iconos** siempre vía el átomo `Icon` (nunca `lucide-react` directo) y con `currentColor`; su color lo decide el estado del padre por contraste (relleno o contorno), no la Variant.
- **Slots.** El contenido libre es un slot `Content` en Figma y `children` en código: Card, Accordion (y `Options` en Radio Group y Checkbox Group). El slot no pone padding ni layout; lo pone lo que va dentro. No hace falta un componente para ello: es la función nativa de Figma. Al clonar algo dentro de un slot por script, entra con posición absoluta: pasarlo a `AUTO`.
- **Instancias anidadas** (el Button de Collapsible, los IconButton de Dialog…): no cambiar sus propiedades de variante; en Figma se bloquean y se avisa en la descripción. Para cambiar su color se redefinen sus variables CSS desde el padre.
- **Accesibilidad.** Textos para lector de pantalla en inglés y por prop. Cada componente nuevo entra en la galería con todas sus variantes, y `npm run a11y` termina sin fallos.
- **Documentación.** Antes de documentar se cierran todas las diferencias código ↔ Figma ("Known gaps: None"). Cada componente: frame "{Nombre} — How to use & Accessibility" en su página de Figma, entrada en `component-inventory.md` y fila en `component-notes.md`.

## 5. Nunca

- Hex, `rgba()` o px sueltos en JSX (en `tokens.css`, solo literales de Figma sin variable, comentados).
- Mode (`--ds-fg-*`, `--ds-bg-*`) o Base (`--ds-color-*`) desde JSX.
- Clases con el prefijo de Sistema Origen: solo `.ds-`.
- Mezclar átomos y organismos, o reimplementar un átomo dentro de otro: importar e instanciar.
- Borrar una variable de Figma sin re-enlazar antes sus usos (los nodos quedan apuntando a un ID muerto).
- Copiar nada del archivo de referencia de La Empresa (`ZeevegAnIFnmJWWxBVgmKo`): tiene fugas, solo se mira.

## 6. Componentes

Detalle de cada uno en `docs/component-notes.md`. **100 piezas: 73 átomos, 26 organismos y 1 plantilla** (10/12; cuenta por entrada de esta lista, las sub-piezas entre paréntesis no suman).

**Átomos (`src/components/`)** — Icon v1.1 · Button v3.1 · IconButton v1.1 · Checkbox v3.1 · Radio v2.1 · Switch v1.1 · Chip v2 · Link v4.1 · LinkList v1 · CTALink v4 · VisuallyHidden v1 · LiveRegion v1 · FieldLabel v1 · HelperText v1 · ValidationMessage v1 · InputText v2.1 · InputDate v2.1 · InputDropdown v2.1 · InputStepper v2.1 · InputTelephone v2.1 · InputAmount v2.1 · InputCombobox v2.1 · Selector v2 (+ SelectorInvoker, SelectorListItem) · AccountSelector v2 (+ invoker, list item) · BadgeNotification v2 · BadgeHighlight v2 · AmountView v2.1 · Pagination v1.1 · Headline v2.2 · Paragraph v1 · SectionHeader v1.1 · Text v1.1 · DescriptionText v1.1 · DetailText v1.1 · List v2 · Divider v1.1 · CellData v1.1 · CellHeader v2 · CellMore v2 · ListView v2.1 · Snackbar v1.1 · InlineNotification v1.1 · Tooltip v1.1 · LoadingSpinner v1.1 · ProgressBar v2 · Dialog v1.1 · DialogSimple v1.1 · ErrorAndEmptyState v1.1 · Scrim v1 · PopoverSheet v1.2 · BottomSheet v1 · Drawer v2 · Card v2.2 · Image v2.3 · Logo v1 · ShapeMedia v1.3 · Video v1.1 · TabItem v3.2 · SegmentedControl v1.1 · Accordion v1.1 · Collapsible v1.1 · CollapsibleIconButton v1.1 · Slider v1.1 · RangeSlider v1.1 · SteppedSlider v1.1 · DropZone v2 · DocumentItem v2.1 · LabelDescription v1 · BottomNavigationItem v1 · CountryFlag v2 · Node v1.1 · StepHor v1.1 · StepVer v1.1

**Organismos (`src/organisms/`)** — ButtonBar v3.1 · Table v1 · CellActions v1 · DescriptionList v2 · FileUpload v2 · FileSelector v1 · Tabs v3.1 · RadioGroup v1 · CheckboxGroup v1 · AccordionGroup v1 · Combobox v1.3 · CountryPicker v1.2 · CurrencyPicker v1.1 · SidebarMenu v1.2 · TopNavigation v1.2 · BottomNavigation v1 · PageTitle v2.1 · ContentGroup v1 · Hero v1.3 · ContentBlock v1.1 · MediaCard v1.1 · Footer v1 · StepIndicatorLarge v1.1 · StepIndicatorSmall v1.1 · StepNavigator v1.1 · SubstepNavigator v1.1

**Plantillas (`src/layouts/`)** — BasicLayout v1

**Siguientes:** inventario completo (12/11) y backlog cerrado (24/11): todas las piezas documentadas y las 56 páginas de componentes de Figma en 🟢 (con Logo, 24/11). Tokens auditados en las 5 colecciones y Youth en código (13/11). Rejilla de 8 estricta: tanda 1 hecha (line-heights + átomos de formulario); tandas 2 y 3 en `docs/tech-debt.md`. Paso 4: pasada A hecha (16/11, `docs/pipeline-figma-mcp.md`); falta la pasada B con Code Connect. Paso 5: layout 1 · Basic en código (10/12); **deuda: ContentGroup y BasicLayout sin componente en Figma** (Fase 1, `docs/figma-twin-layouts.md`; detalle en `docs/tech-debt.md`). Deuda en `docs/tech-debt.md`.

## 7. Workflow

1. **Explore** — `tokens.css` + Figma (variables y estructura del nodo).
2. **Plan** — API, tokens que faltan, diferencias con Figma. Sin código todavía.
3. **Code** — y Figma, si hay que corregirlo; galería, `npm run build`, `npm run a11y`, capturas light/dark.
4. **Docs** — frame en Figma, inventory, component-notes.
5. **PR** — Carol hace el merge. Commits: `Add|Update|Fix [Componente]: descripción`.

**Figma MCP:** usar el conector de claude.ai (OAuth); si falla, `claude mcp remove figma`. Leer la skill `figma-use` antes de cada `use_figma`. Lucide es una librería externa activada en el equipo: no crear iconos locales.
