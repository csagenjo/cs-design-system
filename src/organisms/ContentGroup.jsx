/**
 * ContentGroup — Organismo
 * CS Design System · v1 (10/12/2026)
 *
 * El bloque que repiten los layouts 1–4 (docs/layouts.md, "Content group"):
 * una Card con cabecera, un slot de contenido y, opcionalmente, una
 * InlineNotification y una ButtonBar al final. Solo instancia piezas que ya
 * existen; el único CSS propio es el layout (paddings y gaps, tokens
 * `contentGroup/all/*`).
 *
 *   Card (Full) ─┬─ Cabecera: Headline h2 (md) + HelperText opcional
 *                │            a la derecha: Collapsible "Show / Hide" o Button (nunca los dos)
 *                ├─ Contenido (children): formulario, DescriptionList, Table, Tabs…
 *                └─ InlineNotification + ButtonBar (opcionales)
 *
 * Medidas de "Supplier form · Cards" (Figma 32924:574): padding 24, cabecera
 * con 4 a los lados (el texto cae a plomo con el área de foco de los campos),
 * título → ayuda 8, cabecera → contenido → barra 24.
 *
 * Decisiones:
 *   · Card `full`, como Figma y la pasada A (layouts.md decía Basic, corregido).
 *   · Título siempre `<Headline level={2} size="md">`. Sin `title` no hay
 *     cabecera: es el grupo de solo acciones (la card "Actions" de Figma).
 *   · La notificación va dentro de ButtonBar (`notification`) cuando hay barra,
 *     como en Figma; sin barra, se pinta sola al final.
 *   · `collapsible` y `action` se excluyen: si llegan los dos, gana Collapsible
 *     y avisa por consola en desarrollo.
 *   · Plegado: se ocultan contenido, notificación y barra (`hidden`); la
 *     cabecera queda. Collapsible lleva `aria-expanded` y `aria-controls`.
 *   · `surface="none"`: sin Card (mismo padding y layout), para un grupo que
 *     ya vive dentro de otra superficie, p. ej. el panel de una pestaña.
 *
 * El slot no pone layout: las filas, celdas y su separación las pone lo que
 * va dentro (regla de slots, CLAUDE.md §4).
 *
 * USO:
 *   <ContentGroup title="Identification" helperText="Legal details used on invoices.">
 *     {fields}
 *   </ContentGroup>
 *   <ContentGroup title="Contact" collapsible defaultExpanded={false}>…</ContentGroup>
 *   <ContentGroup title="Bank details" action={{ label: 'Edit', icon: 'edit', onClick }}>…</ContentGroup>
 *   <ContentGroup buttonBar={{ variant: 'form', onCancel, primaryLabel: 'Send', onPrimary }} />
 */
import { useId, useState } from 'react';
import { injectStyles } from '../components/_inputBase';
import { warnOnce } from '../components/_devWarn';
import { Card } from '../components/Card';
import { Headline } from '../components/Headline';
import { HelperText } from '../components/HelperText';
import { Collapsible } from '../components/Collapsible';
import { Button } from '../components/Button';
import { ButtonBar } from './ButtonBar';

const css = `
.ds-content-group__inner {
  display: flex;
  flex-direction: column;
  gap: var(--ds-content-group-gap-generic);
  padding: var(--ds-content-group-padding-generic);
}
.ds-content-group__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-content-group-gap-action-generic);
}
.ds-content-group__heading {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--ds-content-group-gap-header-generic);
  padding-inline: var(--ds-content-group-padding-hor-header-generic);
}
.ds-content-group__trigger { flex-shrink: 0; }
`;

injectStyles('ds-content-group', css);

export function ContentGroup({
  title,
  titleId,
  helperText,
  collapsible = false,
  expanded,                 // controlado (con onToggle)
  defaultExpanded = true,   // no controlado
  onToggle,
  toggleLabels = { expand: 'Show', collapse: 'Hide' },
  action,                   // { label, icon, onClick, href } → Button a la derecha
  notification,             // <InlineNotification …/>
  buttonBar,                // props de ButtonBar
  surface = 'card',         // 'card' | 'none'
  children,
  id,
  className,
  style,
}) {
  const autoId = useId();
  const headingId = titleId || `${autoId}-title`;
  const bodyId = `${autoId}-body`;
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const isControlled = expanded !== undefined;
  const open = !collapsible || (isControlled ? expanded : innerExpanded);

  if (collapsible && action) {
    warnOnce('ContentGroup.collapsible+action', '[DS ContentGroup] `collapsible` y `action` no van juntos: se pinta solo el Collapsible.');
  }

  const toggle = () => {
    if (!isControlled) setInnerExpanded((v) => !v);
    onToggle?.(!open);
  };

  let trigger = null;
  if (collapsible) {
    trigger = (
      <Collapsible className="ds-content-group__trigger" expanded={open} onToggle={toggle}
        controls={bodyId} labels={toggleLabels} />
    );
  } else if (action) {
    trigger = (
      <div className="ds-content-group__trigger">
        <Button type="accent" variant="tertiary" size="md" iconLeft={action.icon}
          onClick={action.onClick} href={action.href}>
          {action.label}
        </Button>
      </div>
    );
  }

  const hasBody = children != null && children !== false;
  const showLooseNotification = notification && !buttonBar;

  const inner = (
    <div className="ds-content-group__inner">
      {title && (
        <div className="ds-content-group__header">
          <div className="ds-content-group__heading">
            <Headline level={2} size="md" id={headingId}>{title}</Headline>
            {helperText && <HelperText>{helperText}</HelperText>}
          </div>
          {trigger}
        </div>
      )}
      {hasBody && <div id={bodyId} hidden={!open}>{children}</div>}
      {showLooseNotification && <div hidden={!open}>{notification}</div>}
      {buttonBar && (
        <div hidden={!open}>
          <ButtonBar {...buttonBar} notification={notification ?? buttonBar.notification} />
        </div>
      )}
    </div>
  );

  const Tag = title ? 'section' : 'div';
  const labelled = title ? { 'aria-labelledby': headingId } : {};
  const classes = ['ds-content-group', className || ''].filter(Boolean).join(' ');

  if (surface === 'none') {
    return <Tag id={id} className={classes} style={style} {...labelled}>{inner}</Tag>;
  }
  return (
    <Card variant="full" as={Tag} id={id} className={classes} style={style} {...labelled}>
      {inner}
    </Card>
  );
}

ContentGroup.displayName = 'ContentGroup';
export default ContentGroup;
