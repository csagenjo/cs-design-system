/**
 * BasicLayout — Plantilla de página
 * CS Design System · v1 (10/12/2026)
 *
 * Layout 1 · Basic (docs/layouts.md): detalles y formularios. Solo marco y
 * huecos, nada de contenido. Instancia el esqueleto común de los layouts 1–6:
 *
 *   TopNavigation (siempre)
 *   ├─ SidebarMenu (opcional; plegado por defecto, click fuera / Escape lo pliegan)
 *   └─ <main> work area
 *        ├─ PageTitle (breadcrumb en Desktop, título h1, descripción opcional de una línea)
 *        └─ pila de content groups (children, máximo 7)
 *
 * Medidas de "Supplier form · Cards" (Figma 32927:2024), iguales a la pasada A:
 * work area 24 arriba y abajo, 16 a los lados; pila de grupos con gap 24 y el
 * mismo padding lateral que PageTitle (16 en Desktop, 8 por debajo de 1024),
 * así el borde de las cards cae a plomo con el título. El lienzo sale de
 * `layout/all/bg/generic` (→ bg/page). Tokens `layout/all/*` y `layout/basic/*`.
 *
 * Reglas que fija la plantilla:
 *   · SidebarMenu y panel de filtros nunca a la vez: Basic no tiene panel de
 *     filtros, así que no hay hueco para él.
 *   · Por debajo de 1024 el menú lateral lo lleva el panel de TopNavigation
 *     (Collapsed): la plantilla no pinta un segundo SidebarMenu.
 *   · Con el menú abierto el contenido se estrecha, nunca queda debajo.
 *   · Más de 7 content groups: aviso por consola en desarrollo (rendimiento).
 *
 * Props:
 *   topNavigation  props de TopNavigation ({ logo, menuItems, selectedId, action, … })
 *   sidebar        props de SidebarMenu ({ title, items, selectedId, onSelect, … }); sin él no hay menú.
 *                  `collapsed`/`onToggleCollapse` opcionales: si no llegan, la plantilla guarda el estado.
 *   pageTitle      { title, description, breadcrumb: [{ label, href? }], breadcrumbLabel?, actions }
 *                  (breadcrumb → PageTitle nav 'breadcrumb', solo visible en Desktop)
 *   contentAs      etiqueta de la pila ('div' por defecto; 'form' en formularios)
 *   contentProps   props de esa etiqueta (onSubmit, noValidate, aria-label…)
 *   children       los content groups
 *
 * USO:
 *   <BasicLayout topNavigation={{ … }} sidebar={{ title: 'Suppliers', items }}
 *     pageTitle={{ title: 'New supplier', breadcrumb: [{ label: 'Suppliers', href: '/suppliers' }, { label: 'New supplier' }] }}
 *     contentAs="form" contentProps={{ noValidate: true, onSubmit }}>
 *     <ContentGroup title="Identification">…</ContentGroup>
 *     <ContentGroup buttonBar={{ … }} />
 *   </BasicLayout>
 */
import { Children, useState } from 'react';
import { injectStyles } from '../components/_inputBase';
import { warnOnce } from '../components/_devWarn';
import { TopNavigation } from '../organisms/TopNavigation';
import { SidebarMenu } from '../organisms/SidebarMenu';
import { PageTitle } from '../organisms/PageTitle';

const MAX_GROUPS = 7;

const css = `
.ds-basic-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ds-layout-bg-generic);
  text-align: start; /* la página no hereda alineación del contenedor (p. ej. el #root centrado de Vite) */
}
.ds-basic-layout__body {
  flex: 1;
  display: flex;
  align-items: stretch;
}
.ds-basic-layout__work {
  flex: 1;
  min-width: 0;
  padding: var(--ds-layout-padding-ver-work-area-generic) var(--ds-layout-padding-hor-work-area-generic);
}
.ds-basic-layout__groups {
  display: flex;
  flex-direction: column;
  gap: var(--ds-layout-basic-gap-generic);
  margin: 0;
  padding-inline: var(--ds-layout-basic-padding-hor-generic);
}
@media (min-width: 1024px) {
  .ds-basic-layout__groups { padding-inline: var(--ds-layout-basic-desktop-padding-hor-generic); }
}
@media (max-width: 1023px) {
  .ds-basic-layout .ds-basic-layout__sidebar { display: none; }
}
`;

injectStyles('ds-basic-layout', css);

export function BasicLayout({
  topNavigation = {},
  sidebar,
  pageTitle = {},
  contentAs: Content = 'div',
  contentProps = {},
  children,
  className,
  style,
}) {
  const [innerCollapsed, setInnerCollapsed] = useState(true);
  const groups = Children.toArray(children);
  if (groups.length > MAX_GROUPS) {
    warnOnce('BasicLayout.max', `[DS BasicLayout] Máximo ${MAX_GROUPS} content groups por página — se recibieron ${groups.length}. Ojo al rendimiento con componentes pesados.`);
  }

  const { title, description, breadcrumb, breadcrumbLabel, actions } = pageTitle;
  const nav = breadcrumb?.length ? { type: 'breadcrumb', items: breadcrumb, ariaLabel: breadcrumbLabel } : pageTitle.nav;

  const sidebarCollapsed = sidebar?.collapsed ?? innerCollapsed;
  const onToggleCollapse = sidebar?.onToggleCollapse ?? (() => setInnerCollapsed((c) => !c));

  return (
    <div className={['ds-basic-layout', className || ''].filter(Boolean).join(' ')} style={style}>
      <TopNavigation {...topNavigation} />
      <div className="ds-basic-layout__body">
        {sidebar && (
          <SidebarMenu {...sidebar} className={['ds-basic-layout__sidebar', sidebar.className || ''].filter(Boolean).join(' ')}
            collapsed={sidebarCollapsed} onToggleCollapse={onToggleCollapse} collapseOnDismiss />
        )}
        <main className="ds-basic-layout__work">
          <PageTitle nav={nav} title={title} description={description} actions={actions} />
          <Content {...contentProps} className={['ds-basic-layout__groups', contentProps.className || ''].filter(Boolean).join(' ')}>
            {children}
          </Content>
        </main>
      </div>
    </div>
  );
}

BasicLayout.displayName = 'BasicLayout';
export default BasicLayout;
