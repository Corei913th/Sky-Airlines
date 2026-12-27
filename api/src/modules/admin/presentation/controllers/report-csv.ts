import type { ReportLine } from '../../domain/repositories/report.repository';

// Excel in French splits on semicolons; the BOM makes it read the file as UTF-8.
const SEPARATOR = ';';
const BOM = '\uFEFF';
// A cell starting with one of these is run as a formula by a spreadsheet.
const FORMULA_START = /^[=+\-@\t\r]/;

const COLUMNS: Array<[keyof ReportLine, string]> = [
  ['paidOn', 'Payé le'],
  ['reference', 'Référence'],
  ['email', 'Client'],
  ['route', 'Trajet'],
  ['status', 'Statut'],
  ['paid', 'Payé'],
  ['refunded', 'Remboursé'],
  ['fee', 'Commission'],
  ['currency', 'Devise'],
];

const cell = (value: string) => {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
};

export const toReportCsv = (lines: ReportLine[]): string =>
  BOM +
  [
    COLUMNS.map(([, title]) => cell(title)),
    ...lines.map((line) => COLUMNS.map(([key]) => cell(line[key]))),
  ]
    .map((cells) => cells.join(SEPARATOR))
    .join('\r\n');
