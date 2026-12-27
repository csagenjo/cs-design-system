/* Ejemplos de las plantillas Dashboard (layouts 5 y 6), una por página: a11y.html?template=<id>.
   Van aparte de Gallery.jsx porque cada plantilla trae su <main> y su h1, y una página
   solo tiene uno. scripts/a11y-scan.mjs las recorre a 1440, 800 y 375. */

import { DashboardGridLayout } from '../layouts/DashboardGridLayout';
import { DashboardMainLayout } from '../layouts/DashboardMainLayout';
import { ContentGroup } from '../organisms/ContentGroup';
import { Table, TableRow } from '../organisms/Table';
import { CellHeader } from '../components/CellHeader';
import { CellData } from '../components/CellData';
import { AmountView } from '../components/AmountView';
import { BadgeHighlight } from '../components/BadgeHighlight';
import { InputDropdown } from '../components/InputDropdown';
import { LinkList } from '../components/LinkList';
import { Paragraph } from '../components/Paragraph';

const noop = () => {};

const css = `
#root { width: auto; border-inline: 0; } /* como App.jsx: la plantilla va a todo el ancho */
.a11y-template { color: var(--ds-fg-default); } /* como .a11y-gallery: el logo de texto hereda el color */
.a11y-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: var(--ds-spacing-xl); }
.a11y-cell { flex: 1 1 0; min-width: 0; } /* el ancho de columna lo pone quien usa Table */
`;

const frame = {
  topNavigation: {
    logo: <span>Logo</span>, ariaLabel: 'Example', selectedId: 'overview',
    menuItems: [{ id: 'overview', label: 'Overview' }, { id: 'suppliers', label: 'Suppliers' }, { id: 'invoices', label: 'Invoices' }],
    action: { label: 'Log out', icon: 'log-out', onClick: noop },
  },
  sidebar: {
    title: 'Overview', ariaLabel: 'Overview menu', selectedId: 'today', onSelect: noop,
    items: [{ id: 'today', label: 'Today' }, { id: 'month', label: 'This month' }],
  },
};
const pageTitle = (title) => ({ title, breadcrumb: [{ label: 'Home', href: '#home' }, { label: title }] });

const filters = (fields) => (
  <ContentGroup title="Filters"
    buttonBar={{ variant: 'form', cancelLabel: 'Clear', onCancel: noop, primaryLabel: 'Apply', onPrimary: noop, ariaLabel: 'Filter actions' }}>
    <div className="a11y-fields">
      {fields.map(([label, options]) => (
        <InputDropdown key={label} label={label} fullWidth defaultValue={options[0]}
          options={options.map((o) => ({ value: o, label: o }))} />
      ))}
    </div>
  </ContentGroup>
);
const gridFilters = filters([['Period', ['This month', 'Last month']], ['Country', ['Spain', 'Portugal']], ['Team', ['All teams', 'Purchasing']]]);
const mainFilters = filters([['Status', ['Overdue', 'Paid']], ['Supplier', ['All suppliers', 'Northwind']]]);

const shortcuts = (title) => (
  <ContentGroup key={title} title={title}>
    <LinkList ariaLabel={title} items={[
      { label: 'New invoice', href: '#new-invoice', rightIcon: false }, { label: 'New supplier', href: '#new-supplier', rightIcon: false }, { label: 'Payment runs', href: '#payment-runs', rightIcon: false },
    ]} />
  </ContentGroup>
);

/* Alturas desiguales a propósito: la fila las iguala. */
const tiles = [
  shortcuts('Shortcuts'),
  <ContentGroup key="due" title="Payments due" helperText="Next 7 days."><AmountView amount="12,480.00" currency="EUR" size="lg" amountWeight="bold" /></ContentGroup>,
  <ContentGroup key="bank" title="Bank connection"><BadgeHighlight variant="positive" label="Connected" /></ContentGroup>,
  <ContentGroup key="overdue" title="Overdue invoices"><BadgeHighlight variant="negative" icon="alert-circle" label="3 overdue" /></ContentGroup>,
  <ContentGroup key="approvals" title="Approvals" helperText="Invoices waiting for a second signature before they can be paid."><Paragraph>5 invoices from 2 suppliers.</Paragraph></ContentGroup>,
  <ContentGroup key="balance" title="Balance"><AmountView amount="48,210.35" currency="EUR" size="lg" amountWeight="bold" /></ContentGroup>,
];

const ROWS = [
  ['Northwind', 'F-2041', '1,250.00 €'],
  ['Contoso Paper', 'F-2038', '640.00 €'],
  ['Fabrikam', 'F-2035', '2,310.50 €'],
];
const mainPiece = (
  <ContentGroup title="Open invoices" titleId="open-invoices">
    <Table ariaLabelledBy="open-invoices">
      <TableRow><CellHeader className="a11y-cell">Supplier</CellHeader><CellHeader className="a11y-cell">Invoice</CellHeader><CellHeader className="a11y-cell" align="right">Amount</CellHeader></TableRow>
      {ROWS.map(([supplier, invoice, amount], i) => (
        <TableRow key={invoice}>
          <CellData className="a11y-cell" lastRow={i === ROWS.length - 1}>{supplier}</CellData>
          <CellData className="a11y-cell" lastRow={i === ROWS.length - 1}>{invoice}</CellData>
          <CellData className="a11y-cell" lastRow={i === ROWS.length - 1} align="right">{amount}</CellData>
        </TableRow>
      ))}
    </Table>
  </ContentGroup>
);
const related = (
  <>
    {shortcuts('Related shortcuts')}
    <ContentGroup title="Payment status"><BadgeHighlight variant="neutral" label="Next run on Friday" /></ContentGroup>
  </>
);

const TEMPLATES = {
  'dashboard-grid': <DashboardGridLayout {...frame} pageTitle={pageTitle('Overview')}>{tiles}</DashboardGridLayout>,
  'dashboard-grid-filters': <DashboardGridLayout {...frame} pageTitle={pageTitle('Overview')} filters={gridFilters}>{tiles}</DashboardGridLayout>,
  'dashboard-main': <DashboardMainLayout {...frame} pageTitle={pageTitle('Invoices')} main={mainPiece} />,
  'dashboard-main-filters': <DashboardMainLayout {...frame} pageTitle={pageTitle('Invoices')} filters={mainFilters} main={mainPiece} />,
  'dashboard-main-related': <DashboardMainLayout {...frame} pageTitle={pageTitle('Invoices')} main={mainPiece} related={related} />,
  'dashboard-main-filters-related': <DashboardMainLayout {...frame} pageTitle={pageTitle('Invoices')} filters={mainFilters} main={mainPiece} related={related} />,
};

export default function Templates({ id }) {
  return (
    <div className="a11y-template">
      <style>{css}</style>
      {TEMPLATES[id] ?? <p data-a11y-error={id}>Unknown template: {id}. Use one of: {Object.keys(TEMPLATES).join(', ')}</p>}
    </div>
  );
}
