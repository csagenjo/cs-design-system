/**
 * DashboardMainLayout — Plantilla de página
 * CS Design System · v1 (27/12/2026)
 *
 * Layout 6 · Dashboard (Main & Related) (docs/layouts.md): una zona principal
 * para trabajar, con filtros opcionales encima e información relacionada al
 * lado. Solo marco y huecos, nada de contenido.
 * Figma: `Layout · Dashboard (Main & Related)` (33254:3487).
 *
 *   _LayoutFrame (TopNavigation, SidebarMenu, <main> con PageTitle)
 *   └─ contenido
 *        ├─ columna principal: filters (opcional) + main
 *        └─ <aside> related (opcional)
 *
 *   · Desde 1024, tres columnas iguales como en Figma: la principal ocupa dos y
 *     related una (no es `2fr 1fr`: la principal incluye un hueco). Related mide
 *     así lo mismo que una tarjeta de DashboardGridLayout.
 *   · Sin related, y por debajo de 1024, una sola columna a todo el ancho.
 *   · Columnas `minmax(0, …)`: una tabla ancha no las ensancha.
 *   · Orden del DOM = orden visual: filters, main, related.
 *
 * Props:
 *   topNavigation, sidebar, pageTitle  como en BasicLayout
 *   filters        filtros de la zona principal; forman parte de la página
 *   main           obligatorio: una sola pieza (aviso en desarrollo si falta)
 *   related        tarjetas con información relacionada o accesos directos
 *   relatedLabel   nombre accesible del <aside> ('Related information')
 *
 * USO:
 *   <DashboardMainLayout topNavigation={{ … }} pageTitle={{ title: 'Invoices' }}
 *     filters={<ContentGroup title="Filters">…</ContentGroup>}
 *     main={<ContentGroup title="Open invoices"><Table>…</Table></ContentGroup>}
 *     related={<ContentGroup title="Shortcuts">…</ContentGroup>} />
 */
import { injectStyles } from '../components/_inputBase';
import { warnOnce } from '../components/_devWarn';
import { LayoutFrame } from './_LayoutFrame';

const css = `
.ds-dashboard-main-layout__content {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: var(--ds-layout-dashboard-gap-generic);
  padding-inline: var(--ds-layout-dashboard-padding-hor-generic);
}
.ds-dashboard-main-layout__main,
.ds-dashboard-main-layout__related {
  display: flex;
  flex-direction: column;
  gap: var(--ds-layout-dashboard-gap-generic);
}
@media (min-width: 1024px) {
  .ds-dashboard-main-layout__content { padding-inline: var(--ds-layout-dashboard-desktop-padding-hor-generic); }
  .ds-dashboard-main-layout__content--related { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ds-dashboard-main-layout__content--related > .ds-dashboard-main-layout__main { grid-column: span 2; }
}
`;

injectStyles('ds-dashboard-main-layout', css);

export function DashboardMainLayout({
  topNavigation,
  sidebar,
  pageTitle,
  filters,
  main,
  related,
  relatedLabel = 'Related information',
  className,
  style,
}) {
  if (!main) {
    warnOnce('DashboardMainLayout.main', '[DS DashboardMainLayout] Falta `main`: la zona principal es obligatoria.');
  }

  return (
    <LayoutFrame topNavigation={topNavigation} sidebar={sidebar} pageTitle={pageTitle}
      className={['ds-dashboard-main-layout', className || ''].filter(Boolean).join(' ')} style={style}>
      <div className={['ds-dashboard-main-layout__content', related ? 'ds-dashboard-main-layout__content--related' : ''].filter(Boolean).join(' ')}>
        <div className="ds-dashboard-main-layout__main">
          {filters}
          {main}
        </div>
        {related && <aside className="ds-dashboard-main-layout__related" aria-label={relatedLabel}>{related}</aside>}
      </div>
    </LayoutFrame>
  );
}

DashboardMainLayout.displayName = 'DashboardMainLayout';
export default DashboardMainLayout;
