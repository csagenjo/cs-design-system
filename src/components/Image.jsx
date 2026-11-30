/**
 * Image — Átomo
 * CS Design System · v2.3 (30/11/2026, alineado con Figma `Image` 32318:269)
 *
 * Foto, ilustración o logo en un marco de proporción fija — `size` (1:1/3:2/
 * 4:3/16:9) × `variant` (roundedCorners/circle; circle solo con 1:1) × `fit`.
 *   fit="cover" (por defecto, Figma Fit=Cover = scaleMode FILL): la imagen
 *     rellena el marco y recorta lo que sobra. Para fotos.
 *   fit="contain" (v2.1, Figma Fit=Contain = scaleMode FIT): la imagen se ve
 *     entera y el gris del marco queda a los lados. Para capturas, diagramas e
 *     ilustraciones que no se pueden recortar. Los logos van con Logo (24/11).
 *
 * caption (v2.2, 24/11): texto plano, nodos o (v2.3) `{ title, description }`
 * = el pie de figura de Figma (título en negrita, salto de línea, descripción
 * en regular). `<strong>` toma `--ds-font-weight-bold`; el color sigue siendo
 * `image/all/fg/caption/generic`. Siempre un único <figcaption>.
 *
 * expandable (v2.3, 30/11, Figma Expandable): para figuras con detalle que
 * hay que leer (capturas, diagramas, tablas); nunca para fotos que solo
 * ilustran. No existe con variant="circle".
 *   En la página: botón Enlarge (IconButton Primary Small, icono maximize-2) a
 *   8 de la esquina inferior derecha, como Pause en Video. Es un <button> real
 *   con aria-haspopup="dialog"; un click en la imagen también la abre (solo
 *   comodidad de ratón: el camino de teclado y lector es Enlarge).
 *   Vista ampliada (ImageExpandedView): diálogo modal sobre Scrim, header de
 *   Dialog (título + Close, sin Back), la misma imagen en contain tan grande
 *   como deja la ventana y la descripción del caption debajo. Escritorio: panel
 *   a 48 de la ventana con radio 12. < 1024: pantalla completa, radio 0, con
 *   pinch zoom (no se bloquea touch-action). `_useModal`: foco a Close, Tab
 *   atrapado, Escape cierra, scroll de la página bloqueado y foco de vuelta a
 *   Enlarge. Scrim o Close también cierran. Sin animación con
 *   prefers-reduced-motion: reduce.
 *
 * Tokens propios (11/11): gap 8 (`image/all/gap/generic`, antes 9 suelto),
 * radio 4 (`…/frame/borderRadius/roundedCorners`, antes reusaba el de Card),
 * gris de espera `…/frame/bg/generic` → bg/subtle (antes bg-subtle desde JSX;
 * en Figma el gris no existía y se ha añadido debajo de la imagen).
 * Expandable (30/11): `--ds-image-*-enlarge-*` y `--ds-image-*-expanded-*`.
 *
 * Accesibilidad: `alt` describe la imagen; `alt=""` solo si es decorativa
 * (por defecto). Con caption se renderiza <figure> + <figcaption>. La vista
 * ampliada repite el mismo alt; su nombre es `title` (aria-labelledby).
 *
 * USO:
 *   <Image size="16:9" src="/promo.jpg" alt="Team at the office" caption="Our main office" />
 *   <Image size="16:9" fit="contain" expandable src="/flow.png" alt="Checkout flow in four screens"
 *          caption={{ title: 'Checkout flow', description: 'Four screens from cart to confirmation.' }} />
 *   <Image size="1:1" variant="circle" src="/avatar.jpg" alt="Profile photo" showCaption={false} />
 */
import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { injectStyles } from './_inputBase';
import { useModal } from './_useModal';
import { DialogHeader } from './_dialogBase';
import { IconButton } from './IconButton';
import { Scrim } from './Scrim';

const ASPECT_RATIO = {
  '1:1': '1 / 1',
  '3:2': '3 / 2',
  '4:3': '4 / 3',
  '16:9': '16 / 9',
};

const css = `
.ds-image {
  display:        flex;
  flex-direction: column;
  gap:            var(--ds-image-gap-generic);
  margin:         0;
}
.ds-image__frame {
  position:      relative;
  width:         100%;
  border-radius: var(--ds-image-border-radius-frame-rounded-corners);
  overflow:      hidden;
  background:    var(--ds-image-bg-frame-generic);
}
${Object.entries(ASPECT_RATIO).map(([k, v]) =>
  `.ds-image--${k.replace(':', '-')} .ds-image__frame { aspect-ratio: ${v}; }`).join('\n')}
.ds-image--circle .ds-image__frame { border-radius: 50%; }
.ds-image__img {
  display:    block;
  width:      100%;
  height:     100%;
  object-fit: cover;
}
.ds-image--contain .ds-image__img { object-fit: contain; }
.ds-image--expandable .ds-image__img { cursor: zoom-in; }
.ds-image__enlarge {
  position: absolute;
  right:    var(--ds-image-inset-enlarge-generic);
  bottom:   var(--ds-image-inset-enlarge-generic);
}
.ds-image__caption {
  font-family: inherit;
  font-weight: var(--ds-font-weight-regular);
  font-size:   var(--ds-fontSize-body-sm);
  line-height: var(--ds-lineHeight-body-sm);
  color:       var(--ds-image-fg-caption-generic);
}
.ds-image__caption strong { font-weight: var(--ds-font-weight-bold); }

/* ─── Vista ampliada ─────────────────────────────────────────────────────── */
.ds-image-expanded-layer {
  position: fixed;
  inset:    0;
  z-index:  var(--ds-image-z-index-expanded);
  display:  flex;
  padding:  0;
}
.ds-image-expanded-layer > .ds-scrim {
  position: absolute;
  inset:    0;
}
.ds-image-expanded {
  --ds-image-expanded-padding: var(--ds-image-padding-expanded-mobile);
  position:       relative;
  display:        flex;
  flex-direction: column;
  box-sizing:     border-box;
  width:          100%;
  min-height:     0;
  background:     var(--ds-image-bg-expanded-generic);
  border-radius:  0;
  overflow:       hidden;
}
.ds-image-expanded-layer > .ds-image-expanded { flex: 1 1 auto; }
.ds-image-expanded--static { height: 100%; }
.ds-image-expanded__body {
  flex:            1 1 auto;
  min-height:      0;
  display:         flex;
  flex-direction:  column;
  justify-content: center;
  gap:             var(--ds-image-gap-generic);
  padding:         0 var(--ds-image-expanded-padding) var(--ds-image-expanded-padding);
  overflow-y:      auto;
}
/* El escenario guarda la proporción del marco y se encoge si no cabe en alto;
   dentro, el marco es tan grande como deja el escenario (container query). */
.ds-image-expanded__stage {
  flex:            0 1 auto;
  min-height:      0;
  width:           100%;
  display:         flex;
  align-items:     center;
  justify-content: center;
  container-type:  size;
}
${Object.entries(ASPECT_RATIO).map(([k, v]) => {
  const [w, h] = k.split(':');
  return `.ds-image-expanded--${k.replace(':', '-')} .ds-image-expanded__stage { aspect-ratio: ${v}; }
.ds-image-expanded--${k.replace(':', '-')} .ds-image__frame { width: min(100cqw, 100cqh * ${w} / ${h}); aspect-ratio: ${v}; }`;
}).join('\n')}
.ds-image-expanded .ds-image__img { object-fit: contain; }
.ds-image-expanded__caption { flex-shrink: 0; align-self: center; max-width: 100%; margin: 0; }

@media (min-width: 1024px) {
  .ds-image-expanded-layer { padding: var(--ds-image-inset-expanded-generic); }
  .ds-image-expanded {
    --ds-image-expanded-padding: var(--ds-image-padding-expanded-desktop);
    border-radius: var(--ds-image-border-radius-expanded-generic);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ds-image-expanded-layer { animation: ds-image-expanded-in 0.2s ease-out; }
}
@keyframes ds-image-expanded-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
`;

injectStyles('ds-image', css);

/** caption → { node, title, description } (acepta texto, nodos u objeto). */
function parseCaption(caption) {
  if (caption && typeof caption === 'object' && !React.isValidElement(caption)
      && ('title' in caption || 'description' in caption)) {
    const { title, description } = caption;
    return {
      node: <>{title && <strong>{title}</strong>}{title && description && <br />}{description}</>,
      title,
      description,
    };
  }
  return { node: caption, title: undefined, description: caption };
}

/**
 * ImageExpandedView — vista ampliada de Image (sub-pieza, como SelectorListItem).
 * Image la monta sola con `expandable`; se exporta para documentarla estática
 * (`modal={false}`: solo el panel, sin capa, Scrim ni gestión de foco).
 */
export function ImageExpandedView({
  size = '16:9',
  src,
  alt = '',
  title,
  description,
  closeLabel = 'Close',
  onClose,
  returnFocusRef,
  modal = true,
  className,
}) {
  const layerRef = useRef(null);
  const frameRef = useRef(null);
  const titleId = useId();
  useModal({ open: modal, containerRef: layerRef, onClose, returnFocusRef });

  // El pie mide lo mismo que la imagen (alineado con sus bordes). CSS no puede:
  // el ancho del marco sale del alto libre, y el alto libre depende del pie.
  // Se mide el marco en vivo; antes de medir, el pie ocupa el ancho del cuerpo.
  const [frameWidth, setFrameWidth] = useState();
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => setFrameWidth(entry.borderBoxSize?.[0]?.inlineSize ?? frame.offsetWidth));
    ro.observe(frame);
    return () => ro.disconnect();
  }, []);
  const ratio = ASPECT_RATIO[size] ? size : '16:9';

  const panel = (
    <div
      className={[
        'ds-image-expanded',
        `ds-image-expanded--${ratio.replace(':', '-')}`,
        modal ? '' : 'ds-image-expanded--static',
        className || '',
      ].filter(Boolean).join(' ')}
      role="dialog"
      aria-modal={modal ? 'true' : undefined}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : alt || undefined}
    >
      <DialogHeader
        color="default"
        size="standard"
        title={title}
        titleId={titleId}
        showArrow={false}
        closeLabel={closeLabel}
        onClose={onClose}
      />
      <div className="ds-image-expanded__body">
        <div className="ds-image-expanded__stage">
          <div ref={frameRef} className="ds-image__frame">
            {src && <img className="ds-image__img" src={src} alt={alt} />}
          </div>
        </div>
        {description && (
          <p className="ds-image__caption ds-image-expanded__caption" style={frameWidth ? { width: frameWidth } : undefined}>
            {description}
          </p>
        )}
      </div>
    </div>
  );

  if (!modal) return <div ref={layerRef}>{panel}</div>;

  return createPortal(
    <div ref={layerRef} className="ds-image-expanded-layer">
      <Scrim onClick={onClose} />
      {panel}
    </div>,
    document.body,
  );
}

ImageExpandedView.displayName = 'ImageExpandedView';

export function Image({
  size = '1:1',               // '1:1' | '3:2' | '4:3' | '16:9'
  variant = 'roundedCorners', // 'roundedCorners' | 'circle' — circle solo con size="1:1"
  fit = 'cover',              // 'cover' (recorta, fotos) | 'contain' (entera, capturas y diagramas)
  src,
  alt = '',                   // describe la imagen; '' = decorativa
  caption,                    // texto, nodos o { title, description }
  showCaption = true,
  expandable = false,         // botón Enlarge + vista ampliada (no con circle)
  expandLabel = 'Enlarge figure',
  closeLabel = 'Close',
  title,                      // header de la vista ampliada; por defecto caption.title
  className,
  style,
}) {
  if (process.env.NODE_ENV !== 'production') {
    if (variant === 'circle' && size !== '1:1') {
      console.warn('[DS Image] variant="circle" solo es válido con size="1:1".');
    }
    if (expandable && variant === 'circle') {
      console.warn('[DS Image] `expandable` no existe con variant="circle"; se ignora.');
    }
  }
  const [open, setOpen] = useState(false);
  const enlargeRef = useRef(null);
  const ratio = ASPECT_RATIO[size] ? size : '1:1';
  const isExpandable = expandable && variant !== 'circle' && !!src;
  const parsed = parseCaption(caption);
  const withCaption = showCaption && caption;
  const Tag = withCaption ? 'figure' : 'div';
  const expandedTitle = title ?? parsed.title;

  if (process.env.NODE_ENV !== 'production' && isExpandable && !expandedTitle) {
    console.warn('[DS Image] `expandable` sin `title` ni caption `{ title }`: la vista ampliada no tiene título.');
  }

  const classes = [
    'ds-image',
    `ds-image--${ratio.replace(':', '-')}`,
    variant === 'circle' ? 'ds-image--circle' : '',
    fit === 'contain' ? 'ds-image--contain' : '',
    isExpandable ? 'ds-image--expandable' : '',
    className || '',
  ].filter(Boolean).join(' ');

  const openView = () => setOpen(true);

  return (
    <Tag className={classes} style={style}>
      <div className="ds-image__frame">
        {src && (
          <img
            className="ds-image__img"
            src={src}
            alt={alt}
            onClick={isExpandable ? openView : undefined}
          />
        )}
        {isExpandable && (
          <IconButton
            ref={enlargeRef}
            className="ds-image__enlarge"
            type="default"
            variant="primary"
            size="small"
            icon="maximize-2"
            ariaLabel={expandLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={openView}
          />
        )}
      </div>
      {withCaption && <figcaption className="ds-image__caption">{parsed.node}</figcaption>}
      {isExpandable && open && (
        <ImageExpandedView
          size={ratio}
          src={src}
          alt={alt}
          title={expandedTitle}
          description={parsed.description}
          closeLabel={closeLabel}
          returnFocusRef={enlargeRef}
          onClose={() => setOpen(false)}
        />
      )}
    </Tag>
  );
}

Image.displayName = 'Image';
export default Image;
