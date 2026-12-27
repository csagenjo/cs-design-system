/**
 * SidebarMenu — Organismo
 * CS Design System · v1.3 (27/12/2026: sangría dentro de la fila)
 *
 * Menú lateral de navegación para back-office — hasta 3
 * niveles de profundidad (Parent → Child → Gran son). Compone `Drawer`
 * (carcasa colapsable — riel de icono ↔ panel ancho, ya construido) +
 * `ListView` (cada fila del árbol, ya construido) — cero átomo nuevo,
 * mismo criterio que Country Picker/Combobox reutilizando SelectorListItem.
 *
 * Comportamiento: 3 niveles, icono + chevron y fila seleccionada con acento.
 * Todos los valores pasan por los tokens `--ds-*` ya existentes.
 *
 * `title` — el nombre de la feature/building block seleccionada en el menú
 * principal. Ese menú principal AÚN NO EXISTE en el catálogo — de momento es
 * un string simple que el consumidor pasa a mano; el día que exista una
 * fuente real, se conecta ahí sin tocar este organismo. Se renderiza como
 * primera línea de `children` dentro de Drawer, NO junto al icono de
 * colapsar/expandir en la misma fila — Drawer no tiene hoy un slot de texto
 * junto al icono (`icon`+`label` en la misma cabecera es una extensión de
 * Drawer que Carol dejó explícitamente para más adelante). Al colapsar, el
 * título desaparece con el resto del contenido — coincide con la referencia
 * (el estado "Hide" solo muestra el icono). Instancia el átomo `Headline`
 * (`level={2} size="xs"` — h2 con el tamaño pequeño; antes `level={6}`, que rompía el orden de encabezados, 20/10) — nunca reimplementado a mano, mismo criterio que
 * el resto del sistema — envuelto en un padding propio (`--ds-sidebar-menu-
 * title-padding-*`, 16/16/8, token real desde Figma).
 *
 * Tercer átomo instanciado además de Drawer/ListView (documentado en Figma
 * como "3 instanced components"). La sangría de cada nivel va dentro de la
 * fila (27/12), por token: Parent 16 (el de ListView), Child 32 y Gran son 48
 * (`--ds-sidebar-menu-padding-row-*`). Hover, foco y ribbon llegan al borde.
 *
 * `items` — árbol real, no una lista plana con indentación manual:
 *   [{ id, label, children?: [{ id, label, children?: [{ id, label }] }] }]
 * Solo 3 niveles tienen tratamiento visual real en Figma (Parent/Child/Gran
 * son) — un 4º nivel se renderiza igual que el 3º (mismo padding, sin
 * truncar el árbol) en vez de fallar en silencio.
 *
 * Máximo recomendado de 8 items en el nivel Parent (raíz de `items`) — el
 * riel se vuelve difícil de escanear de un vistazo por encima de eso; con
 * más de 8, avisa por consola en dev (mismo criterio que CellActions con
 * `>2` acciones), no bloquea el render.
 *
 * Expandir/colapsar RAMAS del árbol se gestiona internamente (estado propio,
 * mismo criterio que AccordionGroup) — al montar, expande automáticamente la
 * rama que contiene `selectedId`, para que la fila seleccionada sea visible
 * de entrada sin que el consumidor tenga que calcularlo.
 *
 * Click fuera COLAPSA el propio Drawer (llama a `onToggleCollapse`) cuando
 * está expandido — vía `usePopoverDismiss` (mismo helper que PopoverSheet/
 * Combobox/CountryPicker), sobre un ref al `Drawer` real (`forwardRef`
 * añadido en `Drawer.jsx` para esto). Solo activo si NO está colapsado —
 * nunca puede auto-expandirse solo, solo colapsarse. Escape hace lo mismo
 * (gratis, mismo hook). Si no se pasa `onToggleCollapse`, no pasa nada
 * (mismo comportamiento que si el consumidor no gestiona el estado).
 *
 * 17/11/2026: un item sin hijos acepta `href` → la fila es un enlace (<a>)
 * y `onSelect` se sigue llamando al pulsarla (para cerrar un menú, p. ej.).
 *
 * USO:
 *   <SidebarMenu
 *     title="Gestión de cuentas"
 *     items={items}
 *     selectedId={selectedId}
 *     onSelect={setSelectedId}
 *     collapsed={collapsed}
 *     onToggleCollapse={() => setCollapsed(c => !c)}
 *   />
 */
import React, { useId, useState, useMemo, useRef } from 'react';
import { injectStyles } from '../components/_inputBase';
import { Drawer } from '../components/Drawer';
import { ListView } from '../components/ListView';
import { Headline } from '../components/Headline';
import { Icon } from '../components/Icon';
import { usePopoverDismiss } from '../components/_popoverDismiss';

const css = `
.ds-sidebar-menu__title {
  padding: var(--ds-sidebar-menu-padding-top-title) var(--ds-sidebar-menu-padding-title-horizontal) var(--ds-sidebar-menu-padding-bottom-title);
}
.ds-sidebar-menu__list { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
/* La sangría va dentro de la fila: hover, foco y ribbon ocupan todo el ancho */
.ds-sidebar-menu__row--child    { --ds-list-view-padding-start: var(--ds-sidebar-menu-padding-row-child); }
.ds-sidebar-menu__row--grandson { --ds-list-view-padding-start: var(--ds-sidebar-menu-padding-row-grandson); }
.ds-sidebar-menu__chevron {
  display:    flex;
  color:      var(--ds-sidebar-menu-fg-chevron-primary);
  transition: transform 0.15s ease;
}
/* ChevronDown (no chevron-up import) + rotate 180° al expandir — mismo
   mecanismo que InputCombobox. Collapsed=down / Expanded=up, igual que
   Figma (chevron-down/chevron-up) — bug real detectado por Carol 17/09:
   antes era ChevronRight rotado 90°, que da Collapsed=derecha/Expanded=
   abajo, justo invertido respecto a Figma. */
.ds-sidebar-menu__chevron--expanded { transform: rotate(180deg); }
`;

injectStyles('ds-sidebar-menu', css);

function collectAncestors(items, targetId, path = []) {
  for (const item of items) {
    const nextPath = [...path, item.id];
    if (item.id === targetId) return path;
    if (item.children) {
      const found = collectAncestors(item.children, targetId, nextPath);
      if (found) return found;
    }
  }
  return null;
}

/* A11y-3 (21/10/2026): antes role="tree" sin treeitems ni flechas (audit §C).
   Ahora es navegación normal — listas anidadas de botones, el patrón que
   recomienda APG para un menú de sitio: Tab recorre las filas visibles, un
   Parent con hijos es un botón de mostrar/ocultar (aria-expanded +
   aria-controls a su lista) y la página abierta lleva aria-current="page". */
function SidebarMenuList({ items, level, listId, selectedId, expandedIds, onSelect, onToggleExpand }) {
  return (
    <ul className="ds-sidebar-menu__list" id={listId}>
      {items.map((item) => (
        <SidebarMenuNode
          key={item.id}
          item={item}
          level={level}
          selectedId={selectedId}
          expandedIds={expandedIds}
          onSelect={onSelect}
          onToggleExpand={onToggleExpand}
        />
      ))}
    </ul>
  );
}

// Tres niveles con tratamiento propio; del 4º en adelante, como el 3º.
const ROW_LEVEL = { 1: '', 2: 'ds-sidebar-menu__row--child', 3: 'ds-sidebar-menu__row--grandson' };

function SidebarMenuNode({ item, level, selectedId, expandedIds, onSelect, onToggleExpand }) {
  const hasChildren = !!item.children?.length;
  const isSelected = item.id === selectedId;
  const isExpanded = expandedIds.has(item.id);
  const childListId = `${useId()}-children`;

  return (
    <li>
      <div className={`ds-sidebar-menu__row ${ROW_LEVEL[Math.min(level, 3)]}`}>
        <ListView
          header={item.label}
          leftPanel={false}
          description={false}
          detail={false}
          selected={isSelected}
          current="page"
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-controls={hasChildren && isExpanded ? childListId : undefined}
          rightPanelContent={hasChildren ? (
            <span className={`ds-sidebar-menu__chevron ${isExpanded ? 'ds-sidebar-menu__chevron--expanded' : ''}`} aria-hidden="true">
              <Icon name="ChevronDown" size="sm" />
            </span>
          ) : null}
          href={hasChildren ? undefined : item.href}
          onClick={() => (hasChildren ? onToggleExpand(item.id) : onSelect(item.id))}
        />
      </div>
      {hasChildren && isExpanded && (
        <SidebarMenuList
          items={item.children}
          level={level + 1}
          listId={childListId}
          selectedId={selectedId}
          expandedIds={expandedIds}
          onSelect={onSelect}
          onToggleExpand={onToggleExpand}
        />
      )}
    </li>
  );
}

export function SidebarMenu({
  title,
  items = [],
  selectedId,
  onSelect,
  collapsed = false,
  onToggleCollapse,
  collapseOnDismiss = true,
  ariaLabel,                  // nombre del <nav>; por defecto el `title`, o "Menu"
  toggleLabel = 'Menu',       // nombre del botón de abrir/cerrar del Drawer   // click fuera / Escape colapsan el menú. TopNavigation lo apaga: dentro de su panel móvil, Escape cierra el panel entero (A11y-1)
  id,
  className,
  style,
}) {
  const initialExpanded = useMemo(() => {
    const ancestors = selectedId ? collectAncestors(items, selectedId) : null;
    return new Set(ancestors || []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // solo al montar — expandir la rama del seleccionado de entrada, no en cada cambio

  const [expandedIds, setExpandedIds] = useState(initialExpanded);

  const rootRef = useRef(null);
  usePopoverDismiss({
    open: collapseOnDismiss && !collapsed,
    onClose: () => onToggleCollapse?.(),
    refs: [rootRef],
  });

  if (process.env.NODE_ENV !== 'production' && items.length > 8) {
    console.warn('[DS SidebarMenu] Máximo recomendado 8 Parent items — se recibieron ' + items.length + '.');
  }

  function toggleExpand(nodeId) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }

  return (
    <Drawer
      ref={rootRef}
      id={id}
      className={className}
      anchor="left"
      dismissable
      collapsed={collapsed}
      onToggleCollapse={onToggleCollapse}
      iconLabel={toggleLabel}
      icon={<Icon name="Menu" />}
      expandedIcon={<Icon name="ArrowLeft" />}
      style={style} /* 03/11: tamaños del Drawer por defecto (72/240), como la composición de Figma; antes 56/312 sin respaldo en Figma */
    >
      {title && (
        <div className="ds-sidebar-menu__title">
          <Headline level={2} size="xs">{title}</Headline>
        </div>
      )}
      <nav aria-label={ariaLabel ?? title ?? 'Menu'}>
        <SidebarMenuList
          items={items}
          level={1}
          selectedId={selectedId}
          expandedIds={expandedIds}
          onSelect={onSelect}
          onToggleExpand={toggleExpand}
        />
      </nav>
    </Drawer>
  );
}

export default SidebarMenu;
