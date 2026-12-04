/**
 * PostIt — Átomo
 * CS Design System · v1 (04/12/2026, alineado con Figma `Post-it` 33223:1524)
 *
 * Nota adhesiva que se coge, se arrastra y se ordena en un tablero (card
 * sorting, mapas de afinidad, retros). Tres textos, de arriba abajo:
 *   · tag    — categoría (Paragraph 14)
 *   · title  — título (Headline sm; `titleLevel` pone la etiqueta, h3 por defecto)
 *   · detail — dato final (Paragraph 14), pegado abajo: notas de la misma
 *              altura alinean su última línea.
 * Tag y Detail van en Default, no en Subtle: Subtle se queda en ≈ 4,0:1 sobre
 * las superficies medium.
 *
 * color: 'primary' | 'secondary' | 'tertiary' (superficies medium de marca) ·
 *        'info' | 'success' | 'warning' (superficies medium de estado). El color
 *        solo agrupa notas; nunca dice un estado: lo dice el texto de tag.
 *
 * Estados (Figma: State = Default · Hover · Focus · Dragging):
 *   · con `onOpen`, el título es un <button> que cubre toda la nota (::after),
 *     así la nota entera abre su contenido y el título sigue siendo un heading.
 *     Hover = velo `postIt/all/bgMix/hover`; Focus = anillo doble por fuera de
 *     la nota (2 + 2), como el resto de controles.
 *   · `dragging` = la nota está cogida: sombra de Card + capa umbra-strong.
 * La nota no se mueve sola: arrastrar (pointer) y mover con teclado lo pone el
 * tablero que la contiene. Nunca solo arrastrando: abrir y ordenar tienen que
 * poder hacerse con teclado y sin gestos.
 *
 * Ancho: lo pone el tablero (192 por defecto en Figma, 2 columnas en móvil).
 * Alto: el del texto; en un tablero, todas las notas con la altura de la más
 * alta para que todos los campos se lean siempre.
 *
 * USO:
 *   <PostIt color="info" tag="Cards" title="Card limits" detail="Mobile app · 2021" />
 *   <PostIt color="primary" tag="Payments" title="Transfers" detail="Web · 2024"
 *           onOpen={() => setOpen(id)} dragging={isDragging} style={{ width: 192 }} />
 */
import { injectStyles } from './_inputBase';
import { Headline } from './Headline';
import { Paragraph } from './Paragraph';

const COLORS = ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning'];

const css = `
.ds-post-it {
  position:       relative;
  display:        flex;
  flex-direction: column;
  justify-content: space-between;
  gap:            var(--ds-post-it-gap-content-generic);
  padding:        var(--ds-post-it-padding-generic);
  background:     var(--ds-post-it-bg);
  border-radius:  var(--ds-post-it-border-radius-generic) var(--ds-post-it-border-radius-generic)
                  var(--ds-post-it-border-radius-fold) var(--ds-post-it-border-radius-generic);
  box-shadow:     var(--ds-post-it-shadow);
  box-sizing:     border-box;
  text-align:     left;
}
.ds-post-it--primary   { --ds-post-it-bg: var(--ds-post-it-primary-bg-generic); }
.ds-post-it--secondary { --ds-post-it-bg: var(--ds-post-it-secondary-bg-generic); }
.ds-post-it--tertiary  { --ds-post-it-bg: var(--ds-post-it-tertiary-bg-generic); }
.ds-post-it--info      { --ds-post-it-bg: var(--ds-post-it-info-bg-generic); }
.ds-post-it--success   { --ds-post-it-bg: var(--ds-post-it-success-bg-generic); }
.ds-post-it--warning   { --ds-post-it-bg: var(--ds-post-it-warning-bg-generic); }

.ds-post-it__header {
  display:        flex;
  flex-direction: column;
  gap:            var(--ds-post-it-gap-generic);
}

/* Velo de hover (Figma: rect Hover) */
.ds-post-it::before {
  content:        '';
  position:       absolute;
  inset:          0;
  border-radius:  inherit;
  background:     transparent;
  pointer-events: none;
}
.ds-post-it--interactive:hover::before { background: var(--ds-post-it-bg-mix-hover); }

/* El título abre la nota y su área cubre la nota entera */
.ds-post-it__action {
  font:        inherit;
  color:       inherit;
  background:  none;
  border:      0;
  padding:     0;
  margin:      0;
  text-align:  inherit;
  cursor:      pointer;
}
.ds-post-it__action::after {
  content:       '';
  position:      absolute;
  inset:         0;
  border-radius: inherit;
}
.ds-post-it__action:focus-visible { outline: none; }
.ds-post-it:has(.ds-post-it__action:focus-visible) {
  outline:        var(--ds-post-it-border-width-focus) solid var(--ds-post-it-border-color-focus-outer);
  outline-offset: var(--ds-post-it-border-width-focus);
  box-shadow:     0 0 0 var(--ds-post-it-border-width-focus) var(--ds-post-it-border-color-focus-inner), var(--ds-post-it-shadow);
}

.ds-post-it--dragging {
  box-shadow: var(--ds-post-it-shadow), var(--ds-post-it-shadow-dragging);
}
.ds-post-it--dragging .ds-post-it__action { cursor: grabbing; }

/* Colores forzados: sin fondo ni sombra, la nota necesita su borde */
@media (forced-colors: active) {
  .ds-post-it { outline: 1px solid CanvasText; }
  .ds-post-it:has(.ds-post-it__action:focus-visible) { outline-color: Highlight; }
}
`;

injectStyles('ds-post-it', css);

export function PostIt({
  color = 'primary',   // 'primary' | 'secondary' | 'tertiary' | 'info' | 'success' | 'warning'
  tag,
  title,
  detail,
  titleLevel = 3,      // 1..6 — la etiqueta del título; el tamaño es siempre sm
  onOpen,              // con onOpen la nota es interactiva (el título es un <button>)
  dragging = false,
  id,
  className,
  ...rest              // style, data-*, handlers de pointer del tablero…
}) {
  const c = COLORS.includes(color) ? color : 'primary';
  const classes = [
    'ds-post-it',
    `ds-post-it--${c}`,
    onOpen ? 'ds-post-it--interactive' : '',
    dragging ? 'ds-post-it--dragging' : '',
    className || '',
  ].filter(Boolean).join(' ');

  return (
    <div id={id} className={classes} {...rest}>
      <div className="ds-post-it__header">
        {tag && <Paragraph size="14">{tag}</Paragraph>}
        <Headline level={titleLevel} size="sm">
          {onOpen
            ? <button type="button" className="ds-post-it__action" onClick={onOpen}>{title}</button>
            : title}
        </Headline>
      </div>
      {detail && <Paragraph size="14">{detail}</Paragraph>}
    </div>
  );
}

export default PostIt;
