export type SomnusCell = string | number | boolean | null;
export type SomnusColumn = {id: string; label?: string};
export type SomnusTable = {
  id: string;
  columns: readonly SomnusColumn[];
  rows: readonly (readonly SomnusCell[])[];
};

export type SomnusTransformOperation =
  | {kind: 'load-table'; fileName?: string}
  | {kind: 'delete-table'}
  | {kind: 'append-row'; values: readonly SomnusCell[]}
  | {kind: 'create-column'; column: SomnusColumn; values: readonly SomnusCell[]}
  | {kind: 'extract-before-digit'; source: string; column: SomnusColumn}
  | {kind: 'difference-column'; left: string; right: string; column: SomnusColumn}
  | {kind: 'deduplicate-column'; keep: string; drop: string}
  | {kind: 'filter-rows' | 'partition-rows'; column: string; threshold: number}
  | {kind: 'sort-rows'; column: string; descending: boolean}
  | {kind: 'strip-suffix'; column: string; suffix: string}
  | {kind: 'edit-row'; rowIndex: number; updates: readonly {column: string; value: SomnusCell}[]}
  | {kind: 'split-column'; column: string; delimiter: string; into: readonly [SomnusColumn, SomnusColumn]}
  | {kind: 'split-rows'; column: string; delimiter: string}
  | {kind: 'left-join'; leftKey: string; rightKey: string}
  | {kind: 'unite-columns'; left: string; right: string; column: SomnusColumn; delimiter: string; keepSourceColumns?: boolean}
  | {kind: 'mean-columns'; columns: readonly string[]; skipNull?: boolean};

export type SomnusTransformRecord = {
  id?: string;
  operation: SomnusTransformOperation;
  tables: readonly SomnusTable[];
  outputNames?: readonly string[];
};

export type SomnusTransformOptions = {scale?: number; maxRows?: number; maxColumns?: number};
type OperationKind = SomnusTransformOperation['kind'];
const operationKinds: readonly OperationKind[] = [
  'load-table', 'delete-table', 'append-row', 'create-column', 'extract-before-digit', 'difference-column', 'deduplicate-column',
  'filter-rows', 'partition-rows', 'sort-rows', 'strip-suffix', 'edit-row', 'split-column',
  'split-rows', 'left-join', 'unite-columns', 'mean-columns',
];

export type SomnusSourceTable = {
  name: string;
  displayedColumns: readonly (string | null)[];
  displayedRows: readonly (readonly SomnusCell[])[];
};

export type SomnusTransformSourceRecord = {
  operation: OperationKind;
  parametersAsPrinted: string;
  inputTables: readonly SomnusSourceTable[];
  outputTables: readonly SomnusSourceTable[];
};

type Point = readonly [number, number];
type Rectangle = {x: number; y: number; width: number; height: number};
type Paint = {color: string; width: number};
type Rail = Rectangle & {radius: number; color: string};
type SourcePlus = {center: Point; size: Point; stroke: Paint};
type FrameRule = Paint & {edge: 'top' | 'right' | 'bottom' | 'left'; offset: number};
type CaptionBadge = {label: string; center: Point; radius: number; fill: string; fontSize: number; textBaseline: number};
export type SomnusSourcePanel = {
  x: number;
  y: number;
  columnWidths: readonly number[];
  cellHeight: number;
  fills?: readonly (readonly (string | null)[])[];
  fontSize?: number;
  titleFontSize?: number;
  titleBaseline?: number;
  cellBaselineOffset?: number;
  textColor?: string;
  border?: Paint;
  shadow?: {right: number; bottom: number; color: string};
  rails?: readonly Rail[];
  outlinedColumns?: readonly (readonly [number, number])[];
  rowLabels?: readonly string[];
  sortColumn?: {index: number; descending: boolean};
};

export type SomnusSourceDisplay = {
  frame: Point;
  tables: readonly SomnusSourcePanel[];
  arrow?: {center: Point; radius: number; color?: string; sourceBox?: Rectangle};
  caption?: {baseline: Point; fontSize: number; badge?: CaptionBadge};
  empty?: Rectangle & {kind: 'load' | 'delete' | 'insert'; outline?: Paint & {dash: number}; plus?: SourcePlus};
  fontFamily?: 'Helvetica';
  connections?: readonly (readonly Point[])[];
  frameRules?: readonly FrameRule[];
  background?: string;
};

export type SomnusTransformData =
  | {inputKind: 'raw'; record: SomnusTransformRecord; options?: SomnusTransformOptions}
  | {inputKind: 'source'; record: SomnusTransformSourceRecord; display: SomnusSourceDisplay;
    program?: SomnusTransformRecord;
    programDisplay?: {
      inputRows: readonly (readonly number[])[];
      outputTruncationPlaces: number;
    };
    publicationExcerpt?: {unlabelledDeleteTable: {rowRails: Point; columnRails: Point}} | {
      inputRows: readonly (readonly number[])[];
      outputRows: readonly (readonly number[])[];
      inputColumns?: readonly (readonly number[])[];
      outputColumns?: readonly (readonly number[])[];
    };
    sourceEvidence?: Readonly<{documentSha256: string; caseKey: string}>};

type CellLayout = Rectangle & {row: number; column: number; fill: string; text: string; unknown: boolean};
type PanelLayout = Rectangle & {
  name: string;
  role: 'input' | 'output';
  cells: CellLayout[];
  titleBaseline: number;
  fontSize: number;
  titleFontSize: number;
  cellBaselineOffset?: number;
  textColor: string;
  border: Paint;
  shadow: {right: number; bottom: number; color: string};
  rails?: readonly Rail[];
  outlines: Rectangle[];
  rowLabels: {text: string; y: number}[];
  sortColumn: {x: number; y: number; fontSize: number; descending: boolean} | null;
  cellHeight: number;
  hiddenRows: number;
  hiddenColumns: number;
};

export type SomnusTransformGeometry = {
  inputKind: 'raw' | 'source';
  operation: OperationKind;
  viewBox: readonly [0, 0, number, number];
  background: string;
  panels: PanelLayout[];
  caption: {text: string; baseline: Point; fontSize: number; badge?: CaptionBadge};
  arrow: {center: Point; radius: number; color: string; sourceBox?: Rectangle};
  fontFamily?: SomnusSourceDisplay['fontFamily'];
  empty: SomnusSourceDisplay['empty'] | null;
  connections: readonly (readonly Point[])[];
  frameRules: (Rectangle & {edge: FrameRule['edge']; color: string})[];
  outputs: readonly SomnusTable[] | null;
  unclassifiedRows: number | null;
  sourceEvidence: Extract<SomnusTransformData, {inputKind: 'source'}>['sourceEvidence'] | null;
};

const PALETTE = ['#55a0a2', '#e47468', '#e8aa53', '#8392aa'] as const;
const HEADER = '#434d4e';
const BORDER = '#707778';
const LIGHT = '#fdfdfd';
const ARROW = '#aab0b2';
const COORDINATE_LIMIT = 32768;

function requireText(value: unknown, field: string, allowEmpty = false): asserts value is string {
  if (typeof value !== 'string' || (!allowEmpty && !value.trim()) || value.length > 1024) {
    throw new Error(field + ' must be a bounded string');
  }
}

function numberCell(value: unknown, field: string): number | null {
  if (value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(field + ' must be numeric or null');
  return value;
}

function stringCell(value: unknown, field: string): string | null {
  if (value === null) return null;
  requireText(value, field, true);
  return value;
}

function checkCell(value: unknown): asserts value is SomnusCell {
  if (value === null || typeof value === 'boolean' || typeof value === 'number' && Number.isFinite(value)) return;
  requireText(value, 'cell', true);
}

function checkRows(rows: SomnusTable['rows'], columns: number): void {
  if (!Array.isArray(rows)) throw new Error('rows must be an array');
  rows.forEach(row => {
    if (!Array.isArray(row) || row.length !== columns) throw new Error('row column count does not match table');
    for (const value of row) checkCell(value);
  });
}

function checkColumns(columns: readonly SomnusColumn[]): void {
  if (!Array.isArray(columns) || !columns.length) throw new Error('table must have columns');
  const seen = new Set<string>();
  for (const column of columns) {
    requireText(column.id, 'column id');
    if (seen.has(column.id)) throw new Error('duplicate column id ' + column.id);
    seen.add(column.id);
    if (column.label !== undefined) requireText(column.label, 'column label', true);
  }
}

function checkTable(table: SomnusTable): void {
  requireText(table.id, 'table id');
  checkColumns(table.columns);
  checkRows(table.rows, table.columns.length);
}

function columnIndex(table: SomnusTable, id: string): number {
  const index = table.columns.findIndex(column => column.id === id);
  if (index === -1) throw new Error('unknown column ' + id);
  return index;
}

function separateIndexes(table: SomnusTable, left: string, right: string): readonly [number, number] {
  const a = columnIndex(table, left);
  const b = columnIndex(table, right);
  if (a === b) throw new Error('operation requires two distinct columns');
  return [a, b];
}

function asTable(id: string, columns: SomnusTable['columns'], rows: SomnusTable['rows']): SomnusTable {
  const output = {id, columns: columns.map(column => ({...column})), rows: rows.map(row => [...row])};
  checkTable(output);
  return output;
}

function derive(record: SomnusTransformRecord) {
  const {operation, tables, outputNames} = record;
  const kind = operation?.kind;
  if (!operationKinds.includes(kind)) throw new Error('unknown Somnus table operation');
  if (!Array.isArray(tables) || tables.length !== (kind === 'left-join' ? 2 : 1)) {
    throw new Error('invalid number of input tables');
  }
  record.tables.forEach(checkTable);
  const input = record.tables[0]!;
  const right = record.tables[1];
  if (right?.id === input.id) throw new Error('input table ids must differ');
  const expected = kind === 'partition-rows' ? 2 : kind === 'delete-table' ? 0 : 1;
  if (outputNames && (!Array.isArray(outputNames) || outputNames.length !== expected ||
    new Set(outputNames).size !== expected)) throw new Error('invalid output names');
  outputNames?.forEach(name => requireText(name, 'output name'));
  const {columns} = input;
  const rows = input.rows.map(row => [...row]);
  const sourceRow = new Map<SomnusTable['rows'][number], number>(rows.map((row, index) => [row, index]));
  const outputRowOrigins: number[][] = [];
  const output = (nextColumns: SomnusTable['columns'], nextRows: SomnusTable['rows'], index = 0,
    origins = nextRows.map((row, rowIndex) => sourceRow.get(row) ?? rowIndex)) => {
    outputRowOrigins[index] = origins;
    return asTable(outputNames?.[index] ?? (kind === 'load-table' ? input.id : input.id + (index ? '_other' : '_out')),
      nextColumns, nextRows);
  };
  let unclassifiedRows = 0;
  let outputs: SomnusTable[];
  let caption: string;
  switch (operation.kind) {
    case 'load-table':
      if (operation.fileName !== undefined) requireText(operation.fileName, 'file name');
      outputs = [output(columns, rows)];
      caption = 'Load table ' + (operation.fileName ?? input.id);
      break;
    case 'delete-table':
      outputs = [];
      caption = 'Delete table ' + input.id;
      break;
    case 'append-row':
      outputs = [output(columns, [...rows, operation.values])];
      caption = 'Create row';
      break;
    case 'create-column': {
      if (!Array.isArray(operation.values) || operation.values.length !== rows.length) {
        throw new Error('manual column requires exactly one value per row');
      }
      outputs = [output([...columns, operation.column], rows.map((row, index) => [...row, operation.values[index]!]))];
      caption = 'Create ' + operation.column.id;
      break;
    }
    case 'extract-before-digit': {
      const index = columnIndex(input, operation.source);
      // Somnus Figure 2(b) prints this fixed pattern; preserve its single-character capture.
      const pattern = /(.).[0-9]/;
      outputs = [output([...columns, operation.column], rows.map(row => {
        const value = row[index];
        const captured = typeof value === 'string' || typeof value === 'number' ? pattern.exec(String(value))?.[1] : null;
        return [...row, captured ?? null];
      }))];
      caption = "Extract " + operation.source + " matching '(.).[0-9]'";
      break;
    }
    case 'difference-column': {
      const [a, b] = separateIndexes(input, operation.left, operation.right);
      outputs = [output([...columns, operation.column], rows.map(row => {
        const left = numberCell(row[a], operation.left);
        const right = numberCell(row[b], operation.right);
        return [...row, left === null || right === null ? null : left - right];
      }))];
      caption = 'Create ' + operation.column.id + ' from ' + operation.left + ' − ' + operation.right;
      break;
    }
    case 'deduplicate-column': {
      const [keep, drop] = separateIndexes(input, operation.keep, operation.drop);
      if (rows.some(row => row[keep] !== row[drop])) throw new Error('duplicate columns have different values');
      outputs = [output(columns.filter((_, index) => index !== drop),
        rows.map(row => row.filter((_, index) => index !== drop)))];
      caption = 'Delete duplicate column ' + operation.drop;
      break;
    }
    case 'filter-rows':
    case 'partition-rows': {
      const index = columnIndex(input, operation.column);
      if (!Number.isFinite(operation.threshold)) throw new Error('threshold must be finite');
      const kept: SomnusTable['rows'][number][] = [];
      const other: SomnusTable['rows'][number][] = [];
      for (const row of rows) {
        const value = numberCell(row[index], operation.column);
        if (value === null) unclassifiedRows += 1;
        else if (value > operation.threshold) kept.push(row);
        else other.push(row);
      }
      outputs = [output(columns, kept)];
      if (kind === 'partition-rows') outputs.push(output(columns, other, 1));
      caption = (kind === 'filter-rows' ? 'Keep rows where ' : 'Subset by ') + operation.column + ' > ' + operation.threshold;
      break;
    }
    case 'sort-rows': {
      const index = columnIndex(input, operation.column);
      if (typeof operation.descending !== 'boolean') throw new Error('descending must be boolean');
      const ranked = rows.map(row => ({row, value: numberCell(row[index], operation.column)}));
      ranked.sort((a, b) => {
        if (a.value === null) return b.value === null ? 0 : 1;
        if (b.value === null) return -1;
        return operation.descending ? b.value - a.value : a.value - b.value;
      });
      outputs = [output(columns, ranked.map(entry => entry.row))];
      caption = 'Sort rows by ' + operation.column + (operation.descending ? ' descending' : ' ascending');
      break;
    }
    case 'strip-suffix': {
      const index = columnIndex(input, operation.column);
      requireText(operation.suffix, 'suffix');
      outputs = [output(columns, rows.map(row => {
        const value = stringCell(row[index], operation.column);
        return row.map((cell, position) => position === index && value !== null && value.endsWith(operation.suffix)
          ? value.slice(0, -operation.suffix.length) : cell);
      }))];
      caption = 'Remove suffix ' + operation.suffix + ' from ' + operation.column;
      break;
    }
    case 'edit-row': {
      if (!Number.isInteger(operation.rowIndex) || operation.rowIndex < 0 || operation.rowIndex >= rows.length) {
        throw new Error('rowIndex does not identify a row');
      }
      if (!Array.isArray(operation.updates) || !operation.updates.length) throw new Error('edit requires updates');
      const updates = new Map<number, SomnusCell>();
      for (const update of operation.updates) {
        const index = columnIndex(input, update.column);
        if (updates.has(index)) throw new Error('an edit has duplicate updates');
        checkCell(update.value);
        updates.set(index, update.value);
      }
      outputs = [output(columns, rows.map((row, index) => index === operation.rowIndex ?
        row.map((value, column) => updates.has(column) ? updates.get(column)! : value) : row))];
      caption = 'Edit row ' + (operation.rowIndex + 1);
      break;
    }
    case 'split-column':
    case 'split-rows': {
      const index = columnIndex(input, operation.column);
      requireText(operation.delimiter, 'delimiter');
      const parts = (row: SomnusTable['rows'][number]) =>
        stringCell(row[index], operation.column)?.split(operation.delimiter) ?? [null];
      if (operation.kind === 'split-column') {
        if (!Array.isArray(operation.into) || operation.into.length !== 2) {
          throw new Error('split-column requires two target columns');
        }
        outputs = [output([...columns, ...operation.into], rows.map(row => {
          const values = parts(row);
          if (values.length > 2) throw new Error('split value has more than two parts');
          return [...row, values[0] ?? null, values[1] ?? null];
        }))];
      } else {
        const split = rows.map(parts);
        outputs = [output(columns, split.flatMap((values, rowIndex) => values.map(value =>
          rows[rowIndex]!.map((cell, at) => at === index ? value : cell))), 0,
          split.flatMap((values, rowIndex) => values.map(() => rowIndex)))];
      }
      caption = (kind === 'split-column' ? 'Split column ' : 'Split rows on ') + operation.column + ' by ' + operation.delimiter;
      break;
    }
    case 'left-join': {
      if (!right) throw new Error('left join requires a right table');
      const leftIndex = columnIndex(input, operation.leftKey);
      const rightIndex = columnIndex(right, operation.rightKey);
      const rightColumns = right.columns.filter((_, index) => index !== rightIndex);
      const byKey = new Map<SomnusCell, SomnusCell[][]>();
      for (const row of right.rows) {
        const key = row[rightIndex]!;
        if (key === null) continue;
        const values = row.filter((_, index) => index !== rightIndex);
        const existing = byKey.get(key);
        if (existing) existing.push(values);
        else byKey.set(key, [values]);
      }
      const unmatched = rightColumns.map(() => null);
      outputs = [output([...columns, ...rightColumns], rows.flatMap(row =>
        (byKey.get(row[leftIndex]!) ?? [unmatched]).map(match => [...row, ...match])))];
      caption = 'Left join on ' + operation.leftKey;
      break;
    }
    case 'unite-columns': {
      const [a, b] = separateIndexes(input, operation.left, operation.right);
      requireText(operation.delimiter, 'delimiter', true);
      if (operation.keepSourceColumns !== undefined && typeof operation.keepSourceColumns !== 'boolean') {
        throw new Error('keepSourceColumns must be boolean');
      }
      const remaining = (_: unknown, index: number) => operation.keepSourceColumns || (index !== a && index !== b);
      outputs = [output([...columns.filter(remaining), operation.column], rows.map(row =>
        [...row.filter(remaining), row[a] === null || row[b] === null ? null :
          String(row[a]) + operation.delimiter + String(row[b])]))];
      caption = 'Merge ' + operation.left + ' and ' + operation.right + ' into ' + operation.column.id;
      break;
    }
    case 'mean-columns': {
      if (!Array.isArray(operation.columns) || !operation.columns.length ||
        (operation.skipNull !== undefined && typeof operation.skipNull !== 'boolean')) {
        throw new Error('mean requires columns and a valid null policy');
      }
      const indexes = operation.columns.map(id => columnIndex(input, id));
      const summaries = indexes.map(index => {
        const values = rows.map(row => numberCell(row[index], columns[index]!.id));
        const numeric = values.filter(value => value !== null);
        if (!numeric.length || (!operation.skipNull && values.length !== numeric.length)) return null;
        // Dividing terms first keeps a finite mean finite even when the unscaled sum would overflow.
        return numeric.reduce((sum, number) => sum + number / numeric.length, 0);
      });
      outputs = [output(indexes.map(index => ({id: columns[index]!.id + '_M',
        label: (columns[index]!.label ?? columns[index]!.id) + '_M'})), [summaries])];
      caption = 'Summarize columns by mean';
      break;
    }
  }
  return {outputs, caption, unclassifiedRows, outputRowOrigins};
}

function bounded(value: number, field: string, allowZero = false): number {
  if (!Number.isFinite(value) || value < (allowZero ? 0 : 0.001) || value > COORDINATE_LIMIT) {
    throw new Error(field + ' is outside the SVG coordinate range');
  }
  return value;
}

function coordinate(value: number, field: string): number {
  if (!Number.isFinite(value) || Math.abs(value) > COORDINATE_LIMIT) {
    throw new Error(field + ' is outside the SVG coordinate range');
  }
  return value;
}

function point(value: Point, field: string): Point {
  if (!Array.isArray(value) || value.length !== 2) throw new Error(field + ' must be a point');
  return [coordinate(value[0], field), coordinate(value[1], field)];
}

function rectangle(value: Rectangle, field: string): Rectangle {
  return {x: coordinate(value.x, field + ' x'), y: coordinate(value.y, field + ' y'),
    width: bounded(value.width, field + ' width'), height: bounded(value.height, field + ' height')};
}

function color(value: string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error('color must be a six-digit hexadecimal RGB value');
  }
  return value;
}

function sourceCaptionBadge(badge: CaptionBadge): CaptionBadge {
  if (!badge || typeof badge.label !== 'string' || !/^[A-Z]$/.test(badge.label)) {
    throw new Error('caption badge requires one uppercase letter');
  }
  const center = point(badge.center, 'badge center');
  const radius = bounded(badge.radius, 'badge radius');
  const textBaseline = coordinate(badge.textBaseline, 'badge text baseline');
  if (Math.abs(textBaseline - center[1]) > radius) throw new Error('badge text baseline must lie inside the circle');
  return {label: badge.label, center, radius, textBaseline, fill: color(badge.fill, '#9d98c2'),
    fontSize: bounded(badge.fontSize, 'badge font size')};
}

function renderPanel(table: SomnusSourceTable, layout: SomnusSourcePanel, role: PanelLayout['role'],
  inputKind: SomnusTransformData['inputKind'], hiddenRows = 0, hiddenColumns = 0): PanelLayout {
  requireText(table.name, 'table name');
  if (!Array.isArray(table.displayedColumns) || !table.displayedColumns.length ||
    !Array.isArray(layout.columnWidths) || layout.columnWidths.length !== table.displayedColumns.length) {
    throw new Error('panels require one layout width per source column');
  }
  table.displayedColumns.forEach(value => { if (value !== null) requireText(value, 'header', true); });
  checkRows(table.displayedRows, table.displayedColumns.length);
  const x = coordinate(layout.x, 'panel x');
  const y = coordinate(layout.y, 'panel y');
  const cellHeight = bounded(layout.cellHeight, 'cell height');
  const fontSize = bounded(layout.fontSize ?? cellHeight / 2, 'cell fontSize');
  const textRows = [table.displayedColumns, ...table.displayedRows];
  if (layout.fills && (!Array.isArray(layout.fills) || layout.fills.length > textRows.length ||
      layout.fills.some(row => !Array.isArray(row) || row.length !== layout.columnWidths.length))) {
    throw new Error('panel fills must align to displayed columns and rows');
  }
  const starts = [x];
  for (const width of layout.columnWidths) {
    starts.push(coordinate(starts.at(-1)! + bounded(width, 'column width'), 'panel right edge'));
  }
  const height = cellHeight * textRows.length;
  coordinate(y + height, 'panel bottom edge');
  const outlines = (layout.outlinedColumns ?? []).map(([first, last]) => {
    if (!Number.isInteger(first) || !Number.isInteger(last) || first < 0 || last < first || last >= starts.length - 1) {
      throw new Error('invalid outlined column range');
    }
    return {x: starts[first]!, y, height, width: starts[last + 1]! - starts[first]!};
  });
  if (layout.rowLabels && layout.rowLabels.length !== table.displayedRows.length) throw new Error('row labels must align with rows');
  const rowLabels = (layout.rowLabels ?? []).map((text, index) => {
    requireText(text, 'row label', true);
    return {text, y: y + cellHeight * (index + 1.5) + fontSize * .34};
  });
  let sortColumn = null;
  if (layout.sortColumn) {
    const {index, descending} = layout.sortColumn;
    if (!Number.isInteger(index) || index < 0 || index >= layout.columnWidths.length ||
      typeof descending !== 'boolean') throw new Error('invalid sort column');
    sortColumn = {x: starts[index + 1]! - fontSize * .75, y: y + cellHeight * .59,
      fontSize: fontSize * .57, descending};
  }
  const cells = textRows.flatMap((row, index) => row.map((value, column) => ({
    x: starts[column]!,
    y: y + cellHeight * index,
    row: index - 1,
    column,
    width: layout.columnWidths[column]!,
    height: cellHeight,
    fill: color(layout.fills?.[index]?.[column] ?? undefined, index === 0 ? HEADER : PALETTE[column % PALETTE.length]!),
    text: value === null ? (inputKind === 'source' ? '' : '—') : typeof value === 'number' ?
      String(inputKind === 'source' ? value : Number(value.toPrecision(10))) : String(value),
    unknown: value === null,
  })));
  return {
    name: table.name, role, x, y, height, width: starts.at(-1)! - x, cells, cellHeight, fontSize,
    titleBaseline: coordinate(layout.titleBaseline ?? y - 0.3 * cellHeight, 'title baseline'),
    titleFontSize: bounded(layout.titleFontSize ?? fontSize, 'title fontSize'),
    ...(layout.cellBaselineOffset === undefined ? {} :
      {cellBaselineOffset: bounded(layout.cellBaselineOffset, 'cell baseline offset', true)}),
    textColor: color(layout.textColor, '#ffffff'),
    border: {color: color(layout.border?.color, BORDER), width: bounded(layout.border?.width ?? cellHeight * .033, 'cell border', true)},
    shadow: {color: color(layout.shadow?.color, '#a9adae'),
      right: bounded(layout.shadow?.right ?? cellHeight * .11, 'shadow right edge', true),
      bottom: bounded(layout.shadow?.bottom ?? cellHeight * .11, 'shadow bottom edge', true)},
    ...(layout.rails === undefined ? {} : {rails: layout.rails.map(rail => ({
      ...rectangle(rail, 'table rail'), radius: bounded(rail.radius, 'table rail radius', true),
      color: color(rail.color, '#a9adae'),
    }))}),
    outlines, rowLabels, sortColumn, hiddenRows, hiddenColumns,
  };
}

function projectSourceRows(tables: readonly SomnusSourceTable[], indexes: readonly (readonly number[])[]): SomnusSourceTable[] {
  if (!Array.isArray(indexes) || indexes.length !== tables.length) {
    throw new Error('source projection requires row indexes for every table');
  }
  return tables.map((table, index) => {
    const rows: readonly number[] = indexes[index]!;
    if (!Array.isArray(rows) || new Set(rows).size !== rows.length ||
      rows.some(row => !Number.isInteger(row) || row < 0 || row >= table.displayedRows.length)) {
      throw new Error('source projection contains an invalid row index');
    }
    return {...table, displayedRows: rows.map(row => table.displayedRows[row]!)};
  });
}

function projectSourceColumns(tables: readonly SomnusSourceTable[], indexes?: readonly (readonly number[])[]): SomnusSourceTable[] {
  if (indexes === undefined) return [...tables];
  if (!Array.isArray(indexes) || indexes.length !== tables.length) {
    throw new Error('source projection requires column indexes for every table');
  }
  return tables.map((table, index) => {
    const columns: readonly number[] = indexes[index]!;
    if (!Array.isArray(columns) || !columns.length || new Set(columns).size !== columns.length ||
        columns.some(column => !Number.isInteger(column) || column < 0 || column >= table.displayedColumns.length)) {
      throw new Error('source projection contains an invalid column index');
    }
    return {...table, displayedColumns: columns.map(column => table.displayedColumns[column]!),
      displayedRows: table.displayedRows.map(row => columns.map(column => row[column]!))};
  });
}

function retainPrintedCells(tables: readonly SomnusSourceTable[], printed: readonly SomnusSourceTable[]): SomnusSourceTable[] {
  if (tables.length !== printed.length) throw new Error('source projection does not match the printed tables');
  return tables.map((table, index) => {
    const mask = printed[index]!;
    if (table.displayedColumns.length !== mask.displayedColumns.length ||
      table.displayedRows.length !== mask.displayedRows.length) {
      throw new Error('source projection does not match the printed cells');
    }
    return {
      name: table.name,
      displayedColumns: table.displayedColumns.map((value, column) => mask.displayedColumns[column] === null ? null : value),
      displayedRows: table.displayedRows.map((row, i) =>
        row.map((value, column) => mask.displayedRows[i]![column] === null ? null : value)),
    };
  });
}

function unlabelledDeleteRails(layout: SomnusSourcePanel, printed: SomnusSourceTable, source: SomnusSourceTable,
  pairs: {rowRails: Point; columnRails: Point}): SomnusSourcePanel {
  const rails = layout.rails ?? [];
  const indexes = [...pairs.rowRails, ...pairs.columnRails];
  const rowCount = printed.displayedRows.length;
  const columnCount = printed.displayedColumns.length;
  if (pairs.rowRails.length !== 2 || pairs.columnRails.length !== 2 || new Set(indexes).size !== 4 ||
      indexes.some(index => !Number.isSafeInteger(index) || index < 0 || index >= rails.length) ||
      source.name !== printed.name || rowCount > source.displayedRows.length || columnCount > source.displayedColumns.length ||
      printed.displayedColumns.some(cell => cell !== null) || printed.displayedRows.some(row => row.some(cell => cell !== null))) {
    throw new Error('source projection requires an unlabelled printed table of compatible size');
  }
  const next = [...rails];
  const resize = ([trackIndex, inkIndex]: Point, dimension: 'height' | 'width', ratio: number) => {
    const track = rails[trackIndex]!, ink = rails[inkIndex]!;
    const crossAxis = dimension === 'height' ? 'width' : 'height';
    if (track.x !== ink.x || track.y !== ink.y || Math.abs(track[crossAxis] - ink[crossAxis]) > 1e-9) {
      throw new Error('source projection requires aligned size rails');
    }
    const size = track[dimension] * ratio;
    next[inkIndex] = {...ink, [dimension]: Math.abs(ink[dimension] - size) > 1e-9 ? size : ink[dimension]};
  };
  resize(pairs.rowRails, 'height', (rowCount+1)/(source.displayedRows.length+1));
  resize(pairs.columnRails, 'width', columnCount/source.displayedColumns.length);
  return {...layout, rails: next};
}

function sourceGeometry(data: Extract<SomnusTransformData, {inputKind: 'source'}>): SomnusTransformGeometry {
  const {record, display, sourceEvidence} = data;
  if (!operationKinds.includes(record.operation)) throw new Error('unknown source operation');
  requireText(record.parametersAsPrinted, 'printed operation');
  const [width, height] = point(display.frame, 'source frame');
  bounded(width, 'frame width');
  bounded(height, 'frame height');
  const program = data.program;
  if (program && program.operation.kind !== record.operation) throw new Error('program and printed operation disagree');
  const outputs = program ? derive(program).outputs : null;
  const toSourceTable = (table: SomnusTable): SomnusSourceTable => ({
    name: table.id,
    displayedColumns: table.columns.map(column => (column.label ?? column.id) || null),
    displayedRows: table.rows,
  });
  const programInputs = program?.operation.kind === 'load-table' ? [] : program?.tables;
  let inputTables = programInputs?.map(toSourceTable) ?? record.inputTables;
  let outputTables = outputs ? outputs.map(toSourceTable) : record.outputTables;
  let layouts=display.tables;
  if (data.publicationExcerpt) {
    if (!program || !outputs || data.programDisplay) throw new Error('source projection requires a single program layout');
    if ('unlabelledDeleteTable' in data.publicationExcerpt) {
      if (record.operation !== 'delete-table' || record.inputTables.length !== 1 || inputTables.length !== 1 ||
          record.outputTables.length || outputTables.length || layouts.length !== 1) {
        throw new Error('source projection requires a single unlabelled delete-table layout');
      }
      layouts=[unlabelledDeleteRails(layouts[0]!,record.inputTables[0]!,inputTables[0]!,data.publicationExcerpt.unlabelledDeleteTable)];
      inputTables=record.inputTables;
    } else {
      const {inputRows, outputRows, inputColumns, outputColumns} = data.publicationExcerpt;
      inputTables = retainPrintedCells(projectSourceColumns(projectSourceRows(inputTables, inputRows), inputColumns), record.inputTables);
      outputTables = retainPrintedCells(projectSourceColumns(projectSourceRows(outputTables, outputRows), outputColumns), record.outputTables);
    }
  } else if (data.programDisplay) {
    if (!program || !outputs) throw new Error('source projection requires a program');
    const {inputRows, outputTruncationPlaces} = data.programDisplay;
    if (!Number.isInteger(outputTruncationPlaces) || outputTruncationPlaces < 0 || outputTruncationPlaces > 12) {
      throw new Error('source projection requires truncation precision from 0 to 12');
    }
    inputTables = projectSourceRows(inputTables, inputRows);
    const factor = 10 ** outputTruncationPlaces;
    outputTables = outputTables.map(table => ({...table,
      displayedRows: table.displayedRows.map(row => row.map(value => {
        if (typeof value !== 'number' || Number.isInteger(value)) return value;
        return Math.trunc(value * factor) / factor;
      })),
    }));
  }
  if (!Array.isArray(inputTables) || !Array.isArray(outputTables) ||
    !Array.isArray(display.tables) || display.tables.length !== inputTables.length + outputTables.length) {
    throw new Error('source panels must correspond to the published tables');
  }
  const tables = [...inputTables, ...outputTables];
  if (!tables.length || tables.length > 3) throw new Error('source panels require between one and three tables');
  const panels = tables.map((table, index) =>
    renderPanel(table, layouts[index]!, index < inputTables.length ? 'input' : 'output', 'source'));
  const center = point(display.arrow?.center ?? [width / 2, height / 2], 'arrow center');
  if (display.fontFamily !== undefined && display.fontFamily !== 'Helvetica') throw new Error('unknown source font family');
  let empty = null;
  if (display.empty) {
    const {kind, outline, plus} = display.empty;
    if (kind !== 'load' && kind !== 'delete' && kind !== 'insert') throw new Error('invalid empty panel kind');
    let sourcePlus: SourcePlus | undefined;
    if (plus) {
      const strokeWidth = bounded(plus.stroke.width, 'plus stroke width');
      const size = point(plus.size, 'plus size');
      if (kind === 'delete' || Math.min(...size) < strokeWidth) throw new Error('plus stroke must fit its source size');
      sourcePlus = {center: point(plus.center, 'plus center'), size,
        stroke: {color: color(plus.stroke.color, '#e5e6e7'), width: strokeWidth}};
    }
    empty = {...rectangle(display.empty, 'empty panel'), kind,
      ...(outline ? {outline: {color: color(outline.color, '#8a9193'),
        width: bounded(outline.width, 'empty outline width'), dash: bounded(outline.dash, 'empty outline dash')}} : {}),
      ...(sourcePlus ? {plus: sourcePlus} : {})};
  }
  const connections = (display.connections ?? []).map(connection => {
    if (connection.length < 2) throw new Error('a column connection needs at least two points');
    return connection.map(value => point(value, 'connection point'));
  });
  const frameRules = (display.frameRules ?? []).map(rule => {
    const offset = bounded(rule.offset, 'frame rule offset', true);
    const thickness = bounded(rule.width, 'frame rule thickness');
    const edge = rule.edge;
    const paint = color(rule.color, '#dddddd');
    switch (edge) {
      case 'top':
      case 'bottom':
        if (offset + thickness > height) throw new Error('frame rule falls outside the fixed frame');
        return {edge, color: paint, x: 0, y: edge === 'top' ? offset : height - offset - thickness, width, height: thickness};
      case 'left':
      case 'right':
        if (offset + thickness > width) throw new Error('frame rule falls outside the fixed frame');
        return {edge, color: paint, x: edge === 'left' ? offset : width - offset - thickness, y: 0, width: thickness, height};
      default:
        throw new Error('unknown frame rule edge');
    }
  });
  return {
    inputKind: 'source', operation: record.operation, viewBox: [0, 0, width, height],
    background: color(display.background, LIGHT), panels,
    arrow: {center, radius: bounded(display.arrow?.radius ?? 12, 'arrow radius'), color: color(display.arrow?.color, ARROW),
      ...(display.arrow?.sourceBox ? {sourceBox: rectangle(display.arrow.sourceBox, 'arrow source box')} : {})},
    caption: {text: record.parametersAsPrinted, baseline: point(display.caption?.baseline ?? [width / 2, height - 12], 'caption baseline'),
      fontSize: bounded(display.caption?.fontSize ?? 14, 'caption fontSize'),
      ...(display.caption?.badge === undefined ? {} : {badge: sourceCaptionBadge(display.caption.badge)})},
    ...(display.fontFamily ? {fontFamily: display.fontFamily} : {}),
    empty, connections, frameRules, outputs, unclassifiedRows: null,
    sourceEvidence: sourceEvidence ? {...sourceEvidence} : null,
  };
}

function limit(value: number, field: string): number {
  if (!Number.isInteger(value) || value < 1 || value > 16) throw new Error(field + ' must be an integer from 1 through 16');
  return value;
}

function outlinedColumns(operation: SomnusTransformOperation, shown: readonly SomnusColumn[],
  role: PanelLayout['role']): readonly (readonly [number, number])[] {
  let ids: readonly string[];
  switch (operation.kind) {
    case 'create-column':
      ids = role === 'input' ? [] : [operation.column.id];
      break;
    case 'extract-before-digit':
      ids = role === 'input' ? [operation.source] : [operation.column.id];
      break;
    case 'difference-column':
    case 'unite-columns':
      ids = role === 'input' ? [operation.left, operation.right] : [operation.column.id];
      break;
    case 'split-column':
      ids = role === 'input' ? [operation.column] : operation.into.map(column => column.id);
      break;
    case 'strip-suffix':
      ids = [operation.column];
      break;
    default:
      return [];
  }
  const ranges: [number, number][] = [];
  for (const [index, column] of shown.entries()) {
    if (!ids.includes(column.id)) continue;
    const last = ranges.at(-1);
    if (last && last[1] === index - 1) last[1] = index;
    else ranges.push([index, index]);
  }
  return ranges;
}

function rawGeometry(data: Extract<SomnusTransformData, {inputKind: 'raw'}>): SomnusTransformGeometry {
  const {record, options} = data;
  const {outputs, caption, unclassifiedRows, outputRowOrigins} = derive(record);
  const scale = bounded(options?.scale ?? 1, 'scale');
  const maxRows = limit(options?.maxRows ?? 3, 'maxRows');
  const maxColumns = limit(options?.maxColumns ?? 3, 'maxColumns');
  const operation = record.operation.kind;
  const inputs = operation === 'load-table' ? [] : record.tables;
  const padding = 18 * scale;
  const cellHeight = 27 * scale;
  const cellWidth = 68 * scale;
  const gap = 54 * scale;
  const panelHeight = (table: SomnusTable) => (1.85 + Math.min(table.rows.length, maxRows)) * cellHeight;
  const stackHeight = (tables: readonly SomnusTable[]) => (tables.length ?
    tables.reduce((sum, table) => sum + panelHeight(table), 0) : 4.85 * cellHeight);
  const stackWidth = (tables: readonly SomnusTable[]) => cellWidth *
    Math.max(...tables.map(table => Math.min(table.columns.length, maxColumns)), tables.length ? 1 : 3);
  const leftWidth = stackWidth(inputs);
  const rightWidth = stackWidth(outputs);
  const plotHeight = Math.max(stackHeight(inputs), stackHeight(outputs));
  const outputX = padding + leftWidth + gap;
  const width = bounded(Math.max(padding * 2 + leftWidth + rightWidth + gap,
    caption.length * 7 * scale + padding * 2), 'viewBox width');
  const height = bounded(plotHeight + 3 * padding, 'viewBox height');
  const offset = (width - (padding * 2 + leftWidth + rightWidth + gap)) / 2;
  let empty: SomnusTransformGeometry['empty'] = null;
  const panels: PanelLayout[] = [];
  const place = (tables: readonly SomnusTable[], x: number, role: PanelLayout['role']) => {
    let y = padding + (plotHeight - stackHeight(tables)) / 2 + cellHeight * .85;
    if (!tables.length) empty = {x, y, width: 3 * cellWidth, height: 4 * cellHeight,
      kind: role === 'input' ? 'load' : 'delete'};
    for (const [tableIndex, table] of tables.entries()) {
      const shownColumns = table.columns.slice(0, maxColumns);
      const shownRows = table.rows.slice(0, maxRows).map(row => row.slice(0, maxColumns));
      const visible = {name: table.id, displayedColumns: shownColumns.map(column => column.label ?? column.id),
        displayedRows: shownRows};
      const rowEncoding = operation === 'append-row' || operation === 'edit-row' || operation === 'filter-rows' ||
        operation === 'partition-rows' || operation === 'sort-rows' || operation === 'split-rows';
      const origins = role === 'output' ? outputRowOrigins[tableIndex] : undefined;
      const fills = [shownColumns.map(() => HEADER), ...shownRows.map((_, row) =>
        shownColumns.map((_, column) => PALETTE[(rowEncoding ? origins?.[row] ?? row : column) % PALETTE.length]!))];
      const selected = record.operation;
      const sortedAt = role === 'output' && selected.kind === 'sort-rows' ?
        shownColumns.findIndex(column => column.id === selected.column) : -1;
      const sortColumn = sortedAt >= 0 && selected.kind === 'sort-rows' ?
        {index: sortedAt, descending: selected.descending} : undefined;
      panels.push(renderPanel(visible,
        {x, y, columnWidths: shownColumns.map(() => cellWidth), cellHeight, fills, sortColumn,
          outlinedColumns: outlinedColumns(selected, shownColumns, role)},
        role, 'raw', table.rows.length - shownRows.length, table.columns.length - shownColumns.length));
      y += panelHeight(table);
    }
  };
  place(inputs, padding + offset, 'input');
  place(outputs, outputX + offset, 'output');
  return {
    inputKind: 'raw', operation, viewBox: [0, 0, width, height], background: LIGHT, panels,
    arrow: {center: [padding + offset + leftWidth + gap / 2, padding + plotHeight / 2], radius: 12 * scale, color: ARROW},
    caption: {text: caption, baseline: [width / 2, height - padding], fontSize: 14 * scale},
    empty, connections: [], frameRules: [], outputs, unclassifiedRows, sourceEvidence: null,
  };
}

export function somnusTransformFromRecord(record: SomnusTransformRecord,
  options: SomnusTransformOptions = {}): Extract<SomnusTransformData, {inputKind: 'raw'}> {
  return {inputKind: 'raw', record, options};
}

export function somnusTransformGeometry(data: SomnusTransformData): SomnusTransformGeometry {
  if (data?.inputKind === 'source') return sourceGeometry(data);
  if (data?.inputKind === 'raw') return rawGeometry(data);
  throw new Error('invalid Somnus input kind');
}
