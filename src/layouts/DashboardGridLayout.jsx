/**
 * DashboardGridLayout — Plantilla de página
 * CS Design System · v1 (27/12/2026)
 *
 * Layout 5 · Dashboard (Grid) (docs/layouts.md): una página de inicio con
 * tarjetas del mismo tamaño, independientes entre sí. Solo marco y huecos, nada
 * de contenido. Figma: `Layout · Dashboard (Grid)` (33254:1251).
 *
 *   _LayoutFrame (TopNavigation, SidebarMenu, <main> con PageTitle)
 *   └─ contenido
 *        ├─ filters (opcional): filtros y botones que afectan a todo el dashboard
 *        └─ rejilla de tarjetas (children)
 *
 *   · 1 columna; 2 desde 768; 3 desde 1024. Columnas `minmax(0, 1fr)`: un
 *     contenido ancho no las ensancha.
 *   · Las tarjetas de una fila miden lo mismo: la más alta manda. Cada tarjeta
 *     tiene que ser hija directa (sin envoltorios) para estirarse.
 *   · El orden del DOM es el orden visual: filtros y luego tarjetas por filas.
 *   · Si una tarjeta necesita más sitio que las demás, es DashboardMainLayout.
 *
 * Props:
 *   topNavigation, sidebar, pageTitle  como en BasicLayout
 *   filters        campos y botones de todo el dashboard, a todo el ancho
 *   children       las tarjetas, una por tema
 *
 * USO:
 *   <DashboardGridLayout topNavigation={{ … }} sidebar={{ … }} pageTitle={{ title: 'Overview' }}
 *     filters={<ContentGroup title="Filters" buttonBar={{ … }}>…</ContentGroup>}>
 *     <ContentGroup title="Shortcuts">…</ContentGroup>
 *     <ContentGroup title="Payments due">…</ContentGroup>
 *   </DashboardGridLayout>
 */
import { injectStyles } from '../components/_inputBase';
import { LayoutFrame } from './_LayoutFrame';

const css = `
.ds-dashboard-grid-layout__content {
  display: flex;
  flex-direction: column;
  gap: var(--ds-layout-dashboard-gap-generic);
  padding-inline: var(--ds-layout-dashboard-padding-hor-generic);
}
.ds-dashboard-grid-layout__tiles {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: stretch;
  gap: var(--ds-layout-dashboard-gap-generic);
}
@media (min-width: 768px) {
  .ds-dashboard-grid-layout__tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1024px) {
  .ds-dashboard-grid-layout__content { padding-inline: var(--ds-layout-dashboard-desktop-padding-hor-generic); }
  .ds-dashboard-grid-layout__tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
`;

injectStyles('ds-dashboard-grid-layout', css);

export function DashboardGridLayout({ topNavigation, sidebar, pageTitle, filters, children, className, style }) {
  return (
    <LayoutFrame topNavigation={topNavigation} sidebar={sidebar} pageTitle={pageTitle}
      className={['ds-dashboard-grid-layout', className || ''].filter(Boolean).join(' ')} style={style}>
      <div className="ds-dashboard-grid-layout__content">
        {filters}
        <div className="ds-dashboard-grid-layout__tiles">{children}</div>
      </div>
    </LayoutFrame>
  );
}

DashboardGridLayout.displayName = 'DashboardGridLayout';
export default DashboardGridLayout;
