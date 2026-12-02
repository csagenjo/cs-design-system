/**
 * TopNavigation — Organismo
 * CS Design System · v1.2
 *
 * Barra de navegación principal para Web (genérico — no ata a un consumidor
 * concreto, mismo criterio que Page Title). Reemplaza las 576 variantes
 * combinatorias de la librería de origen (iOS/Android × Device × Left/Right
 * Panel — Sistema Origen nunca construyó una versión Web) por un puñado de
 * props reales.
 *
 * RESPONSIVE DE VERDAD, no un componente por breakpoint: las dos capas
 * (`__desktop`/`__collapsed`) se renderizan las dos siempre, y una media
 * query (`--ds-top-navigation-breakpoint`) decide cuál se ve — igual de
 * simple que decidió Carol para no repetir el problema de Sistema Origen
 * (imposible hacer responsive de verdad con esa arquitectura de variantes).
 *
 * Por encima del breakpoint: Logo (slot libre) + fila de `TabItem`
 * (`size="l"`, sin límite de items) + `Button` de acción (opcional, `action`). Un item
 * con `flydown` abre un MEGA-MENÚ (`Card`, ancho completo de la barra —
 * ref. real de Carol: mollie.com/es, 25/09) al hacer hover/focus, con los
 * links agrupados por columna — cada link es un `Link` re-tematizado
 * LOCALMENTE (solo en este CSS, sin tocar el átomo compartido) para que el
 * subrayado permanente no "manche" el panel con muchos enlaces en columna —
 * hallazgo real de Carol, confirmado visualmente en Figma. Mismo mecanismo
 * que Collapsible re-tematizando Button.
 *
 * `flydown` — array de `{ groupTitle?, links }`, SIN límite de columnas ni
 * de enlaces por columna (composición libre, no variantes — mismo criterio
 * que CellActions/StepIndicatorLarge). `groupTitle` es opcional: referencia
 * real de Carol (La Plataforma) confirma flydowns reales con 1 a 6+ columnas, de
 * 1 a 7+ enlaces cada una, y al menos un caso sin título de grupo en
 * absoluto (lista plana).
 *
 * El panel abre con un "Tab title" (label del propio `menuItem`, en cabecera,
 * fuera del layout de columnas) — añadido en Figma 24/09: nombra sin
 * ambigüedad a qué tab pertenece el flydown visible, motivado en parte por
 * el fix de abajo (con el hover-close corregido ya no hacía falta para
 * evitar el flydown equivocado, pero Carol lo mantuvo como refuerzo visual
 * real, confirmado en Figma). Usa `--ds-top-navigation-fg-flydown-tab-title-generic`
 * (Component token nuevo — antes de esta sesión el texto de Figma saltaba
 * directo a `headline/fg/default`, Mode, sin capa de Componente).
 *
 * Cierre de deuda (25/09): un grupo puede llevar `featured` en vez de
 * `links` — `{ groupTitle?, featured: { size, variant, src, alt, caption,
 * showCaption } }` — para la columna promocional (`Variant=Featured` en
 * Figma, antes `.Featured`/`.FlydownImage`). Instancia el átomo `Image`
 * (nuevo, ver `components/Image.jsx`) tal cual, sin reimplementar el
 * recorte de imagen ni la aspect-ratio.
 *
 * Ancho SIEMPRE el de la barra (= el de la página, `left/right:0` contra el
 * `<nav>` raíz, nunca una `width` propia) — sin esto, hubo 4 intentos reales
 * fallidos calculando/midiendo el ancho a mano (ver git log si hace falta el
 * detalle); anclarlo al 100% del padre los cierra todos de una vez. Alto:
 * columnas CSS reales (`column-width`/`max-height`/`column-fill:auto`),
 * NUNCA scroll en una capa flotante — un grupo largo sin columnas hermanas
 * salta de columna en cuanto se queda sin alto (`break-inside: avoid` por
 * grupo) en vez de crecer sin límite. `--ds-top-navigation-height-flydown`
 * es aproximado a propósito ("de un vistazo"), no una garantía matemática
 * para cualquier volumen de contenido — pensado para el rango real visto en
 * La Plataforma (hasta ~6 grupos, ~7 enlaces cada uno).
 *
 * Por debajo del breakpoint: Logo + `IconButton` (Menu) — SIN botón de
 * salir aparte. El IconButton abre `SidebarMenu` (ya construido) sobre un
 * `Scrim` — mismo árbol de información que el flydown, reestructurado: cada
 * `menuItem` es un Parent, cada link de sus grupos flydown es un Child, y
 * `exitLabel` se añade como ÚLTIMO item plano del árbol (pedido explícito
 * de Carol: en mobile, Salir es una opción más del menú desplegado, no un
 * control aparte junto al hamburger). **Simplificación v1 consciente:** el
 * título de grupo del flydown ("no es linkable", según la referencia) se
 * pierde en esta vista — SidebarMenu no tiene un nivel "encabezado no
 * clicable", así que los links de todos los grupos de un item se aplanan
 * como Children directos. Aceptable porque es una vista de apoyo (móvil/
 * tablet), no la primaria.
 *
 * 17/11/2026 (v1.2), para usarla también en un sitio web:
 *   · `action` — `{ label, icon?, href? | onClick? }`, el botón de la derecha
 *     (y última opción del menú móvil). Es opcional: sin `action` no hay
 *     botón. Sustituye a `exitLabel`/`onExit`, que siguen funcionando y
 *     equivalen a `action={{ label, icon: 'log-out', onClick }}`.
 *   · `href` en cada item de `menuItems` (sin flydown) → la pestaña es un
 *     enlace (<a>), también en el menú móvil: se abre en otra pestaña, se
 *     comparte, y la actual lleva aria-current="page".
 *
 * USO:
 *   <TopNavigation
 *     logo={<MyLogo />}
 *     action={{ label: 'Log out', icon: 'log-out', onClick: () => logout() }}
 *     menuItems={[
 *       { id: 'clientes', label: 'Clientes' },
 *       {
 *         id: 'facturacion', label: 'Facturación y servicios',
 *         flydown: [
 *           { groupTitle: 'Facturación', links: [{ label: 'Facturas', href: '/facturas' }] },  // href → <a>; solo onClick → <button>
 *           { groupTitle: 'Sistema de pago', links: [{ label: 'Cobros', onClick: fn }] },
 *         ],
 *       },
 *     ]}
 *   />
 */
import React, { useId, useRef, useState } from 'react';
import { injectStyles } from '../components/_inputBase';
import { TabItem } from '../components/TabItem';
import { IconButton } from '../components/IconButton';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Image } from '../components/Image';
import { Link } from '../components/Link';
import { Scrim } from '../components/Scrim';
import { SidebarMenu } from './SidebarMenu';
import { useModal } from '../components/_useModal';

const css = `
.ds-top-navigation {
  position: relative;
  width: 100%;
  background: var(--ds-top-navigation-bg-generic);
  box-sizing: border-box;
}
.ds-top-navigation__desktop,
.ds-top-navigation__collapsed {
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* La barra va de borde a borde; el contenido se alinea con el ancho máximo de las secciones. */
  padding: 0 max(var(--ds-top-navigation-padding-hor-generic), calc((100% - var(--ds-top-navigation-width-max-generic)) / 2 + var(--ds-top-navigation-padding-hor-generic)));
}
.ds-top-navigation__desktop { display: flex; }
.ds-top-navigation__collapsed { display: none; }

@media (max-width: 1023px) {
  .ds-top-navigation__desktop { display: none; }
  .ds-top-navigation__collapsed { display: flex; }
}

.ds-top-navigation__left { display: flex; align-items: center; gap: var(--ds-top-navigation-gap-generic); min-width: 0; }
.ds-top-navigation__tabs { display: flex; align-items: stretch; }
/* Sin position propio (A11y-1): el flydown vive DENTRO de su item (orden de
   Tab correcto) pero se sigue anclando al <nav> raíz — ancho de barra completo. */
.ds-top-navigation__item { position: static; }

.ds-top-navigation__flydown {
  /* Mega-menú a ancho completo de página (25/09, ref. real de Carol:
     mollie.com/es — aparece en mouseover, siempre el mismo ancho que la
     barra). Se ancla a .ds-top-navigation (el nav raíz, position:relative +
     width:100% ya existente) — no a la pestaña ni a .__tabs, que no llegan
     al borde (Logo/Salir quedan fuera) — con left/right:0 en vez de una
     width propia, así SIEMPRE ocupa el 100% real de la barra = la página,
     sin importar cuántos px mida, nunca hace falta medir ni acotar al
     viewport (ancho ya no es auto/calculado, lo fija el padre). Cierra
     todo el
     historial de bugs de ancho de la versión anterior (card compacta
     flotando junto a la pestaña) — ver git log si hace falta el detalle.
  */
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: var(--ds-top-navigation-gap-flydown-generic);
  padding: var(--ds-top-navigation-padding-flydown-generic) var(--ds-top-navigation-padding-hor-generic);
  text-align: left; /* el boilerplate de Vite pone text-align:center en body — mismo
    bug real ya cazado en Accordion/InlineNotification. Con columnas estrechas
    (Group title) apenas se notaba; con el "Tab title" a ancho completo del
    panel quedaba muy centrado — se corrige aquí, en la raíz, para cubrir
    todos los textos del flydown de una vez, no solo el título del tab. */
}
.ds-top-navigation__flydown-title {
  /* "Tab title" (Figma, 24/09) — nombra el tab cuyo flydown se ve, para que
     nunca quede ambigüedad de a qué pestaña pertenece el panel abierto. */
  font-family: inherit;
  font-weight: var(--ds-font-weight-bold);
  font-size: var(--ds-fontSize-headline-xs);
  line-height: var(--ds-lineHeight-headline-xs);
  color: var(--ds-top-navigation-fg-flydown-tab-title-generic);
}
.ds-top-navigation__flydown-columns {
  /* Columnas CSS reales, no flex-wrap — flex-wrap solo resuelve el desborde
     de ANCHO (una fila entera pasa a la siguiente), pero un ÚNICO grupo
     largo (p. ej. una lista plana de 7 enlaces sin columnas hermanas)
     simplemente crecía en alto sin límite. column-width + max-height (con
     column-fill:auto) hacen que el CONTENIDO fluya y salte de columna en
     columna en cuanto se queda sin alto — nunca scroll, nunca crece
     indefinido. Aproximado a propósito ("de un vistazo"), no es garantía
     matemática para cualquier volumen — pensado para el rango real visto en
     La Plataforma (hasta ~6 grupos, ~7 enlaces cada uno). */
  max-height: var(--ds-top-navigation-height-flydown);
  column-width: var(--ds-top-navigation-width-flydown-column);
  column-gap: var(--ds-top-navigation-gap-flydown-column-generic);
  column-fill: auto;
}
.ds-top-navigation__group {
  display: flex;
  flex-direction: column;
  gap: var(--ds-top-navigation-gap-flydown-links-group-generic);
  padding: var(--ds-top-navigation-padding-flydown-links-group-generic);
  margin-bottom: var(--ds-top-navigation-gap-flydown-column-generic);
  break-inside: avoid; /* un grupo nunca se parte entre 2 columnas */
}
.ds-top-navigation__group-title {
  font-family: inherit;
  font-weight: var(--ds-font-weight-bold);
  font-size: var(--ds-fontSize-label-sm);
  color: var(--ds-top-navigation-fg-flydown-group-title-generic);
}
.ds-top-navigation__group-links { display: flex; flex-direction: column; gap: var(--ds-top-navigation-gap-flydown-links-group-generic); }

/* re-tematiza Link SOLO aquí — subrayado permanente -> hover/focus.
   Mismo mecanismo que Collapsible re-tematizando Button, sin tocar el
   átomo compartido ni sus otros consumidores. */
.ds-top-navigation__group-links .ds-link {
  --ds-link-border-color-bottom-default: transparent;
  --ds-link-border-color-bottom-accent:  transparent;
}
.ds-top-navigation__group-links .ds-link:hover,
.ds-top-navigation__group-links .ds-link:focus-visible {
  --ds-link-border-color-bottom-default: var(--ds-top-navigation-flydown-link-underline-hover);
  --ds-link-border-color-bottom-accent:  var(--ds-top-navigation-flydown-link-underline-hover);
}

.ds-top-navigation__scrim-wrap {
  position: fixed;
  inset: 0;
  z-index: 30;
}
.ds-top-navigation__mobile-panel {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--ds-top-navigation-width-mobile-panel);
  z-index: 31;
  background: var(--ds-top-navigation-bg-generic);
}
`;

injectStyles('ds-top-navigation', css);

function flydownToSidebarChildren(flydown, onSelectLeaf, parentId) {
  if (!flydown) return undefined;
  // grupos "featured" (imagen promocional) se omiten aquí — es contenido
  // decorativo, no navegable, SidebarMenu solo aplana links reales.
  return flydown
    .filter((group) => !group.featured)
    .flatMap((group, groupIndex) =>
      group.links.map((link, i) => {
        const id = `${parentId}-${groupIndex}-${i}`;
        onSelectLeaf[id] = link.onClick;
        return { id, label: link.label, href: link.href };
      })
    );
}

export function TopNavigation({
  logo,
  menuItems = [],
  selectedId,              // 03/11: sección actual → pestaña seleccionada (ribbon) + aria-current="page"
  action,                  // 17/11: { label, icon?, href? | onClick? } — botón a la derecha; sin action no hay botón
  exitLabel,               // API anterior: equivale a action={{ label: exitLabel, icon: 'log-out', onClick: onExit }}
  onExit,
  ariaLabel = 'Main',            // nombre del landmark <nav> (inglés por defecto, decisión 20/10)
  openMenuLabel = 'Open menu',   // botón hamburguesa (mobile)
  menuLabel = 'Menu',            // nombre del panel móvil
  closeMenuLabel = 'Close menu', // flecha de cerrar del panel móvil (02/12)
  className,
  style,
}) {
  const [openFlydownId, setOpenFlydownId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const baseId = useId();
  const flydownId = (itemId) => `${baseId}-flydown-${itemId}`;
  const mobilePanelId = `${baseId}-mobile`;
  const triggerRefs = useRef({});
  // Abierto por hover: el click siguiente lo "fija" en vez de cerrarlo (si no,
  // un usuario de ratón que pasa por encima y luego hace click lo vería cerrarse).
  const openedByHover = useRef(false);
  const mobileModalRef = useRef(null);

  // API anterior (exitLabel/onExit) → action con el icono de salir.
  const act = action || (onExit || exitLabel
    ? { label: exitLabel || 'Log out', icon: 'log-out', onClick: onExit }
    : null);

  const closeMobileMenu = () => setMobileMenuOpen(false);
  // Panel móvil = modal de verdad: foco dentro, Tab atrapado, fondo inert,
  // Escape cierra, foco de vuelta al botón hamburguesa (A11y-1, audit §B).
  useModal({ open: mobileMenuOpen, containerRef: mobileModalRef, onClose: closeMobileMenu });

  // los leaves del árbol de SidebarMenu solo llevan id/label — el onClick
  // real de cada link/menuItem se guarda aparte y se resuelve en handleSelect
  const onSelectLeaf = {};
  const sidebarItems = menuItems.map((item) => {
    onSelectLeaf[item.id] = item.onClick;
    return {
      id: item.id,
      label: item.label,
      href: item.flydown ? undefined : item.href,
      children: flydownToSidebarChildren(item.flydown, onSelectLeaf, item.id),
    };
  });
  // La acción NO es un botón aparte junto al hamburger en mobile — es la última
  // opción del propio SidebarMenu desplegado (pedido explícito de Carol).
  if (act) {
    onSelectLeaf.action = act.onClick;
    sidebarItems.push({ id: 'action', label: act.label, href: act.href });
  }

  function handleSidebarSelect(id) {
    onSelectLeaf[id]?.();
    closeMobileMenu();
  }

  // Flydown = patrón "disclosure navigation" (A11y-1, audit §C): el item con
  // flydown es un botón que lo abre/cierra (click, Enter, Espacio) con
  // aria-expanded; Escape lo cierra y devuelve el foco al botón; salir del
  // menú con Tab lo cierra. El hover de ratón sigue funcionando igual.
  function closeFlydown({ returnFocus = false } = {}) {
    const id = openFlydownId;
    setOpenFlydownId(null);
    if (returnFocus && id) triggerRefs.current[id]?.focus();
  }

  return (
    <nav className={`ds-top-navigation ${className || ''}`} style={style} aria-label={ariaLabel}>
      {/* ── Desktop ─────────────────────────────────────────────────────── */}
      <div className="ds-top-navigation__desktop">
        <div className="ds-top-navigation__left">
          {logo}
          <div
            className="ds-top-navigation__tabs"
            role="list"
            onMouseLeave={() => setOpenFlydownId(null)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && openFlydownId) {
                e.stopPropagation();
                closeFlydown({ returnFocus: true });
              }
            }}
            onBlur={(e) => {
              if (openFlydownId && !e.currentTarget.contains(e.relatedTarget)) setOpenFlydownId(null);
            }}
          >
            {menuItems.map((item) => {
              const hasFlydown = Boolean(item.flydown);
              const isOpen = hasFlydown && openFlydownId === item.id;
              return (
                <div
                  key={item.id}
                  role="listitem"
                  className="ds-top-navigation__item"
                  // hover sobre un item SIN flydown debe cerrar el que estuviera
                  // abierto — bug real reportado por Carol 24/09.
                  onFocus={() => {
                    // El foco pasa a OTRO item del menú → se cierra el flydown abierto.
                    if (openFlydownId && openFlydownId !== item.id) setOpenFlydownId(null);
                  }}
                  onMouseEnter={() => {
                    openedByHover.current = hasFlydown && openFlydownId !== item.id;
                    setOpenFlydownId(hasFlydown ? item.id : null);
                  }}
                >
                  <TabItem
                    size="l"
                    role={null}
                    selected={item.id === selectedId}
                    aria-current={item.id === selectedId ? 'page' : undefined}
                    ref={(el) => { triggerRefs.current[item.id] = el; }}
                    aria-expanded={hasFlydown ? isOpen : undefined}
                    aria-controls={hasFlydown ? flydownId(item.id) : undefined}
                    href={hasFlydown ? undefined : item.href}
                    onClick={hasFlydown
                      ? () => {
                          if (isOpen && openedByHover.current) { openedByHover.current = false; return; }
                          openedByHover.current = false;
                          setOpenFlydownId(isOpen ? null : item.id);
                        }
                      : item.onClick}
                  >
                    {item.label}
                  </TabItem>
                  {isOpen && (
                    <Card className="ds-top-navigation__flydown" id={flydownId(item.id)}>
                      <span className="ds-top-navigation__flydown-title">{item.label}</span>
                      <div className="ds-top-navigation__flydown-columns">
                        {item.flydown.map((group, groupIndex) => (
                          <div className="ds-top-navigation__group" key={groupIndex}>
                            {group.groupTitle && (
                              <span className="ds-top-navigation__group-title">{group.groupTitle}</span>
                            )}
                            {group.featured ? (
                              <Image {...group.featured} />
                            ) : (
                              <div className="ds-top-navigation__group-links">
                                {group.links.map((link) => (
                                  <Link key={link.label} size="xs" emphasis="low" rightIcon={false} href={link.href} onClick={link.onClick}>
                                    {link.label}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {act && (
          <Button type="accent" variant="tertiary" size="lg" iconRight={act.icon} href={act.href} onClick={act.onClick}>{act.label}</Button>
        )}
      </div>

      {/* ── Mobile/Tablet, colapsado ────────────────────────────────────── */}
      <div className="ds-top-navigation__collapsed">
        {logo}
        <IconButton
          type="default"
          variant="tertiary"
          icon="Menu"
          ariaLabel={openMenuLabel}
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileMenuOpen ? mobilePanelId : undefined}
          aria-haspopup="dialog"
          onClick={() => setMobileMenuOpen(true)}
        />
      </div>

      {mobileMenuOpen && (
        <div ref={mobileModalRef}>
          <div className="ds-top-navigation__scrim-wrap">
            <Scrim onClick={closeMobileMenu} />
          </div>
          <div
            className="ds-top-navigation__mobile-panel"
            id={mobilePanelId}
            role="dialog"
            aria-modal="true"
            aria-label={menuLabel}
          >
            {/* dentro del panel móvil el menú ocupa todo su ancho; la sección
                actual se marca igual que en escritorio (selectedId). La flecha
                del Drawer cierra el panel (02/12: antes no hacía nada, y el panel
                solo se cerraba con el Scrim, que en pantallas estrechas casi no se ve) */}
            <SidebarMenu items={sidebarItems} selectedId={selectedId} onSelect={handleSidebarSelect} collapseOnDismiss={false}
              onToggleCollapse={closeMobileMenu} toggleLabel={closeMenuLabel}
              style={{ '--ds-drawer-size-expanded': '100%' }} />
          </div>
        </div>
      )}
    </nav>
  );
}

export default TopNavigation;
