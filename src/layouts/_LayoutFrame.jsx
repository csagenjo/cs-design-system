/**
 * _LayoutFrame — Esqueleto común de las plantillas (interno, no se exporta)
 * CS Design System · v1 (27/12/2026)
 *
 * El marco que comparten los layouts 1–6 (docs/layouts.md, "Shared skeleton"),
 * extraído de BasicLayout sin cambios de aspecto:
 *
 *   TopNavigation (siempre)
 *   ├─ SidebarMenu (opcional; plegado por defecto, click fuera / Escape lo pliegan)
 *   └─ <main> work area
 *        ├─ PageTitle (breadcrumb en Desktop, título h1, descripción opcional)
 *        └─ children: el contenido de cada plantilla
 *
 * Work area 24 arriba y abajo, 16 a los lados; lienzo `layout/all/bg/generic`
 * (→ bg/page). El padding lateral y los huecos del contenido son de cada plantilla.
 *
 *   · Por debajo de 1024 el menú lateral lo lleva el panel de TopNavigation
 *     (Collapsed): aquí no se pinta un segundo SidebarMenu.
 *   · Con el menú abierto el contenido se estrecha, nunca queda debajo.
 *
 * Props: topNavigation, sidebar, pageTitle (ver BasicLayout), className, style, children.
 */
import { useState } from 'react';
import { injectStyles } from '../components/_inputBase';
import { TopNavigation } from '../organisms/TopNavigation';
import { SidebarMenu } from '../organisms/SidebarMenu';
import { PageTitle } from '../organisms/PageTitle';

const css = `
.ds-layout-frame {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ds-layout-bg-generic);
  text-align: start; /* la página no hereda alineación del contenedor (p. ej. el #root centrado de Vite) */
}
.ds-layout-frame__body {
  flex: 1;
  display: flex;
  align-items: stretch;
}
.ds-layout-frame__work {
  flex: 1;
  min-width: 0;
  padding: var(--ds-layout-padding-ver-work-area-generic) var(--ds-layout-padding-hor-work-area-generic);
}
/* El menú llega hasta abajo, como en Figma. El Drawer lleva height: 100%, que sin un
   alto definido en el padre se queda en su contenido; con auto lo estira el flex. */
.ds-layout-frame .ds-layout-frame__sidebar { height: auto; }
@media (max-width: 1023px) {
  .ds-layout-frame .ds-layout-frame__sidebar { display: none; }
}
`;

injectStyles('ds-layout-frame', css);

export function LayoutFrame({ topNavigation = {}, sidebar, pageTitle = {}, children, className, style }) {
  const [innerCollapsed, setInnerCollapsed] = useState(true);

  const { title, description, breadcrumb, breadcrumbLabel, actions } = pageTitle;
  const nav = breadcrumb?.length ? { type: 'breadcrumb', items: breadcrumb, ariaLabel: breadcrumbLabel } : pageTitle.nav;

  const sidebarCollapsed = sidebar?.collapsed ?? innerCollapsed;
  const onToggleCollapse = sidebar?.onToggleCollapse ?? (() => setInnerCollapsed((c) => !c));

  return (
    <div className={['ds-layout-frame', className || ''].filter(Boolean).join(' ')} style={style}>
      <TopNavigation {...topNavigation} />
      <div className="ds-layout-frame__body">
        {sidebar && (
          <SidebarMenu {...sidebar} className={['ds-layout-frame__sidebar', sidebar.className || ''].filter(Boolean).join(' ')}
            collapsed={sidebarCollapsed} onToggleCollapse={onToggleCollapse} collapseOnDismiss />
        )}
        <main className="ds-layout-frame__work">
          <PageTitle nav={nav} title={title} description={description} actions={actions} />
          {children}
        </main>
      </div>
    </div>
  );
}

export default LayoutFrame;
