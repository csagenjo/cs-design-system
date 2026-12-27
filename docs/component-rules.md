# Reglas de tokens y componentes

Detalle de las reglas que resume `CLAUDE.md` (§3 y §4). Leer antes de crear o
cambiar un componente o un token.

## Tokens — 5 capas

`Base → Theme → Mode (light/dark) → Component → Device (Mobile/Tablet/Desktop)`

- **Color: Component → Mode → Theme → Base, sin saltar capas** (rompe dark y multi-tema). JSX usa solo `--ds-{componente}-*`; los bloques de componente de `tokens.css` usan `var()` de Mode.
- **Tipografía: excepción.** No cambia con Theme ni Mode, así que se consume directa de Device (`fontSize/*`, `fontWeight/*`, `lineHeight/*`).
- **Spacing:** `spacing/*` fijo en los 3 devices; solo `layout/margin|gutter` es responsive; `spacing/none` (0) para huecos que ya cubre el line-height.
- **Rejilla de 8 estricta (13/11).** El tamaño exterior de todo componente, área de foco incluida, y todos los line-heights son múltiplos de 8. Un padding interno puede no serlo (2, 4, 20) si el exterior cuadra. Excepciones: tamaños de icono de Lucide (16/20), Divider (1), puntero de Popover y frames de móvil de documentación.
- **Nombres de Component tokens: la propiedad primero.** `componente/variante/propiedad/elemento/estado` (`tabs/all/fg/icon/error`); `root` no se escribe, la variante (`all`) y el estado (`generic`) siempre. En CSS, `--ds-{componente}-[variante-]{propiedad}-{elemento}-{estado}` (`--ds-tabs-fg-icon-error`), sin `all`, `common` ni `root`. Detalle en `token-architecture.md`.
- **Nombres:** color de icono por el contraste que resuelve (`on-color`, `on-outline-default`), nunca por la Variant de origen. Eje de color entre variantes = `default` (sin marca) / `secondary` (con marca), nunca `primary`; `generic` solo si el valor es igual en todas las variantes.
- **Temas:** Retail en `:root`; Youth con `<html data-theme="youth">` (primary↔secondary al mismo paso, el resto igual). Galería: `?theme=youth&mode=dark`.
- **Icono sobre superficie de color:** `fg/icon/onColor` (blanco en los dos modos), nunca `fg/icon/inverse` (pasa a negro en dark).
- **Exportar tokens:** export nativo de Figma (Variables → Export modes, DTCG; un ZIP por colección), que llega en `~/Downloads/DDMMAAAA/`. Descomprimir en `tokens/<Colección>/` de la rama, revisar el diff por nombre de token (el orden de Figma cambia), pasar `npm run tokens:check` (alias que resuelven, 0 valores sin enlace, 0 saltos de capa fuera de `tokens/layer-exceptions.json`, recuentos al día) y subirlo a la PR. El hex de `$value` es el valor resuelto; el enlace real va en `aliasData`.

## Componentes

- **Foco.** Un color para todo el sistema (`borderColor/focus-outer`, contraste ≥ 3:1) + hueco `focus-inner`, 2 + 2 px. Controles sueltos (Button, IconButton, Checkbox, Radio, Switch, Chip, inputs): anillo por fuera del control y dentro de un **área de foco de 4 px** del propio componente (`…/padding/focusArea/generic`; `margin` o `padding` en código, en todos los estados; `fullWidth` la descuenta). Filas apiladas (ListView, SelectorListItem, celdas): anillo doble por dentro. Figma: rects `Focus inner` / `Focus outer` en todas las variantes, ocultos salvo en Focus.
- **Hover, tres familias.** Azul (`bg/hover-primary`) en filas y opciones que son la superficie (Checkbox, Radio, Selector, ListView, Tabs, Steps, Slider, filas de tabla). Velo (`opacity/hover`, negro 10 % / blanco 10 % en dark) en controles que van encima de cualquier fondo (Button, IconButton, Chip, Link, CTALink, botones de InputStepper). Borde en las cajas de texto (Text, Dropdown, Date, Stepper, Telephone, Amount): solo el borde pasa a `borderColor/emphasis` y el fondo sigue en `bg/default`, para no confundirse con "seleccionado" ni bajar el contraste del texto. Pressed = opacidad (Tabs: gris). Disabled por tokens, nunca opacidad.
- **Inputs.** Caja común en `_inputBase.js` (Text, Dropdown, Date, Stepper, Telephone, Amount) con los estados de Figma (Initial, Enabled, Hover, Focus, Error, Read-only, Disabled). Lo repetido entre inputs va a `Input/InputCommon`. Label → ayuda 0 y campo → error 0 (el line-height de 24 ya deja el aire), ayuda → campo 8. El campo mide 56: en código el padding vertical descuenta el borde (`--ds-input-padding-ver-inner`), porque en Figma el borde va por dentro. Label, ayuda y error son átomos con tokens propios (`FieldLabel`, `HelperText`, `ValidationMessage`), sin margen exterior: el espacio lo pone el padre. Asterisco de obligatorio solo en la label o en la leyenda del grupo.
- **Iconos** siempre vía el átomo `Icon` (nunca `lucide-react` directo) y con `currentColor`; su color lo decide el estado del padre por contraste (relleno o contorno), no la Variant.
- **Slots.** El contenido libre es un slot `Content` en Figma y `children` en código: Card, Accordion, Drawer (y `Options` en Radio Group y Checkbox Group). El slot no pone padding ni layout; lo pone lo que va dentro (el del Drawer reserva solo su borde). No hace falta un componente para ello: es la función nativa de Figma. Al clonar algo dentro de un slot por script, entra con posición absoluta: pasarlo a `AUTO`.
- **Instancias anidadas** (el Button de Collapsible, los IconButton de Dialog…): no cambiar sus propiedades de variante; en Figma se bloquean y se avisa en la descripción. Para cambiar su color se redefinen sus variables CSS desde el padre.
- **Accesibilidad.** Textos para lector de pantalla en inglés y por prop. Cada componente nuevo entra en la galería con todas sus variantes, y `npm run a11y` termina sin fallos.
- **Documentación.** Antes de documentar se cierran todas las diferencias código ↔ Figma ("Known gaps: None"). Cada componente: frame "{Nombre} — How to use & Accessibility" en su página de Figma, entrada en `component-inventory.md` y fila en `component-notes.md`.
