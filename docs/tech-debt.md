# Deuda técnica abierta

Solo lo que sigue pendiente (27/12/2026). Lo resuelto y el detalle de cada
punto, con su historia, están en `docs/changelog.md` → "Registro de deuda
técnica". Al cerrar un punto: se borra de aquí y se apunta en el changelog.

## Documentación

- **Inventario completo (12/11).** Todas las piezas tienen entrada en `component-inventory.md` y frame en Figma, más el índice `component-index.md`. Al tocar un componente, actualizar los tres.

## Componentes

- **ContentGroup y BasicLayout sin componente en Figma (10/12).** Están en código (`src/organisms/ContentGroup.jsx`, `src/layouts/BasicLayout.jsx`); en Figma el layout Basic son frames sueltos ("Basic - 1st trial") y cada content group es una instancia de Cards rellenada a mano. Fase 1: crear el componente Content Group y la plantilla Basic según `docs/figma-twin-layouts.md`, con sus tokens `contentGroup/all/*` y `layout/basic/*` (hoy solo en `tokens.css`, comentados como pendientes; `layout/all/*` ya existe en Figma, 26/12), y añadir la capa Description a Page Title (`pageTitle/all/gap/description/generic`). Corregir también los frames "Basic - Form" / "Basic - Form Expanded" (gap 10, card desalineada 8 px, ButtonBar absoluta, alturas fijas, Top Navigation a 1280).
- **Layout 7 · Article / Case study sin construir en código (10/12).** La plantilla existe en Figma (página "Content": `Layout · Article / Case study`, `Article · Section`, `Article · Back bar`); falta su plantilla en `src/layouts/` (huecos 7 y 9 de `docs/layouts.md`).
- **Layouts 5 y 6 · Dashboard, piezas provisionales en Figma (26/12).** En las dos plantillas (página "Dashboard"), las tarjetas son instancias de Cards rellenadas a mano: cambiarlas cuando exista el componente Content Group.
- **Drawer sin slot en Figma (27/12).** El menú lateral de las plantillas es un Drawer vacío y no se puede rellenar dentro de la instancia: el componente no tiene slot `Content`, y en la página Sidebar Menu las filas van superpuestas. No espera a un componente Sidebar Menu: se descartó en septiembre y es una composición (Drawer + Headline + List View). Pendiente de decidir: añadir el slot al Drawer.

- **Área de foco de Button / Icon Button en otros componentes.** Las instancias crecieron 8 px (08/10). Revisar cada padre (TopNavigation, PageTitle…; InlineNotification revisado 10/11; Collapsible revisado 12/11: el área la pone el Button anidado y no hay gap que restar: Figma ya cuenta el área en el Button Container); si un gap se diseñó con el botón pegado al borde, restar 4 en el token del padre, nunca quitar el área.
- **Drawer: icono + título en la misma fila del toggle.** Hoy el título de SidebarMenu va como primera línea del contenido.
- **Tamaño 19 fuera de escala.** body/md pasó a 20 (17/11), pero `typography/fontSize/19` sigue en label/lg, headline/sm (móvil), headline/xs (desktop), subheadline/sm y title/md. Llevarlos a la escala de 4 (20) en la tanda 2 o 3 de la rejilla de 8.
- **SidebarMenu: límites conocidos.** Colapsado oculta el árbol entero (sin vista solo iconos con tooltip) y no tiene slot de pie (perfil, salir, versión).

## Tokens

- **249 Component tokens publicados en la librería.** Decidir si es intencionado o hay que ocultarlos (en junio solo se publicaban ~41).
- **Enlaces a variables borradas en páginas antiguas.** Calendar, Paragraph y Changelog conservaban enlaces muertos (de unos 100 en total). Bottom Sheet se rehízo el 24/11 (set antiguo borrado) y Videoplayer pasó a Video; ya no quedan páginas ⚠. Comprobar si Calendar, Paragraph y Changelog siguen teniéndolos. Regla: antes de borrar una variable, re-enlazar sus usos.

- **Rejilla de 8 · tanda 2 (botones y navegación).** Fuera de rejilla tras la tanda 1: IconButton 52/76, CTA link 52, Tab Item y Tabs 52, Segmented Control 36/52, Snackbar 52, TopNavigation 52, Collapsible Icon Button 52, PageTitle 84.
- **Rejilla de 8 · tanda 3 (datos y paneles).** Table (celdas 36), List View (paneles 36/59), Selector (116/188/212), Description List (65–197), Steps (60/84), Dialog header (44/60), Picker (100–476), Country/Currency Picker (122–238), Tooltip (20/26), Slider knob (58), AmountView (.Amount 20–36), flydown de TopNavigation (203–299, 12 textos con line-height suelto), Checkmark List (28–44). En código: textarea Adaptive (77) y Combobox con chips (71) crecen fuera de rejilla.
- **Frames *How to use* de Card y Accordion:** mencionar el slot `Content` (ya está en el inventario).

- **No hay token de font-family en código (17/11).** Figma tiene `fontFamily/default` (Nunito) y `fontFamily/narrow`, pero `tokens.css` no expone ninguna `--ds-font-family-*`: los componentes heredan la fuente de la página y cada app la declara a mano (el portfolio pone `'Nunito Variable'` en `body`). Añadir `--ds-font-family-default` (y `narrow` si llega a tener uso) desde Device, como el resto de la tipografía, y aplicarlo en la raíz de cada componente o en `foundations.css`. Decidir también cómo se carga la fuente (el sistema no la empaqueta).
- **El rosa de la forma del Hero va en un tema Portfolio (17/11).** `hero/all/bg/backdrop/generic` apunta a `bg/surface/secondary-medium`: rosa en Retail (`#FED8E8`, dark `#631C39`), pero con `data-theme="youth"` pasa a teal (`#CBE7EE`), porque Youth intercambia primary↔secondary. El rosa es la marca del portfolio, no del sistema: crear un tema **Portfolio** en Theme (con su paleta secondary) y aplicarlo con `<html data-theme="portfolio">` en el portfolio, en lugar de depender de que Retail sea rosa. Mismo caso para la fuente (punto anterior) si el portfolio llega a usar otra.

## Figma

- **Sección antigua con 6 component sets sin uso.** Revisar y archivar.
- **Copia de una librería antigua en la cuenta de Figma.** Revisar y archivar.
- **Barrido de `Placeholder/Placeholder` y `Notification Count`.** Descripciones con un enlace externo que hay que quitar; solo se limpió Description List.
- **Instancia suelta de `Image`** en la página 🟢 Image, fuera de cualquier frame. Confirmar si se borra.
- **Filete `borderColor/elevated` en el resto de superficies flotantes** (Dialog, Drawer primary): en dark su sombra negra no se ve. Ya lo llevan la Card Basic (11/11), Popover Sheet y el Picker de Combobox, Country y Currency (12/11).
