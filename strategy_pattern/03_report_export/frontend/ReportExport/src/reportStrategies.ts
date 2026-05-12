export type SalesRecord = {
  id: string;
  product: string;
  category: string;
  amount: number;
  date: string;
};

const SALES_DATA: SalesRecord[] = [
  { id: "S001", product: "Laptop Pro",      category: "Electronics", amount: 12999, date: "2024-01-15" },
  { id: "S002", product: "Office Chair",    category: "Furniture",   amount:  3499, date: "2024-01-18" },
  { id: "S003", product: "Wireless Mouse",  category: "Electronics", amount:   299, date: "2024-01-22" },
  { id: "S004", product: "Standing Desk",   category: "Furniture",   amount:  6990, date: "2024-02-03" },
  { id: "S005", product: "USB-C Hub",       category: "Electronics", amount:   449, date: "2024-02-07" },
  { id: "S006", product: "Monitor 4K",      category: "Electronics", amount:  8499, date: "2024-02-14" },
  { id: "S007", product: "Ergonomic Chair", category: "Furniture",   amount:  4299, date: "2024-02-19" },
  { id: "S008", product: "Webcam HD",       category: "Electronics", amount:   899, date: "2024-03-01" },
];

// --- Filter strategies ---

export type FilterStrategy = {
  name: string;
  label: string;
  filter: (records: SalesRecord[]) => SalesRecord[];
};

export const allRecordsFilter: FilterStrategy = {
  name: "all",
  label: "Alle poster",
  filter: (records) => records,
};

export const topPerformersFilter: FilterStrategy = {
  name: "top",
  label: "Toppselgere (> 5 000 kr)",
  filter: (records) => records.filter((r) => r.amount > 5000),
};

export const electronicsFilter: FilterStrategy = {
  name: "electronics",
  label: "Elektronikk",
  filter: (records) => records.filter((r) => r.category === "Electronics"),
};

export const filterStrategies: FilterStrategy[] = [
  allRecordsFilter,
  topPerformersFilter,
  electronicsFilter,
];

// --- Export strategies ---

export type ExportResult =
  | { type: "text"; content: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export type ExportStrategy = {
  name: string;
  label: string;
  export: (records: SalesRecord[]) => ExportResult;
};

export const csvExport: ExportStrategy = {
  name: "csv",
  label: "CSV",
  export: (records) => ({
    type: "text",
    content: [
      "Id,Produkt,Kategori,Beløp,Dato",
      ...records.map((r) => `${r.id},${r.product},${r.category},${r.amount},${r.date}`),
    ].join("\n"),
  }),
};

export const jsonExport: ExportStrategy = {
  name: "json",
  label: "JSON",
  export: (records) => ({
    type: "text",
    content: JSON.stringify(records, null, 2),
  }),
};

export const tableExport: ExportStrategy = {
  name: "table",
  label: "Tabell",
  export: (records) => ({
    type: "table",
    headers: ["Id", "Produkt", "Kategori", "Beløp", "Dato"],
    rows: records.map((r) => [
      r.id,
      r.product,
      r.category,
      `${r.amount.toLocaleString("no-NO")} kr`,
      r.date,
    ]),
  }),
};

export const exportStrategies: ExportStrategy[] = [csvExport, jsonExport, tableExport];

// --- Context function ---

export type ReportOutput = {
  recordCount: number;
  exportResult: ExportResult;
};

export function generateReport(
  filterStrategy: FilterStrategy,
  exportStrategy: ExportStrategy
): ReportOutput {
  const filtered = filterStrategy.filter(SALES_DATA);
  return {
    recordCount: filtered.length,
    exportResult: exportStrategy.export(filtered),
  };
}
