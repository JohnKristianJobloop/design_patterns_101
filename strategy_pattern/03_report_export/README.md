# Steg 03 — Rapporteksport

Det mest avanserte eksemplet: en rapportgenerator som bruker **to uavhengige strategier simultaneously** — én for filtrering og én for eksportformat. Dette viser at strategimønsteret er **komposiserbart**.

---

## Struktur

```
«IFilterStrategy»               «IExportStrategy»
      ^                               ^
      |___________________            |_______________________________
      |         |         |           |              |                |
AllRecords  TopPerformers Category   CsvExport   JsonExport   MarkdownExport

[ReportGenerator (kontekst)]
  - _filter: IFilterStrategy
  - _exporter: IExportStrategy
  - SetFilter(filter)
  - SetExporter(exporter)
  - Generate(data)
      → filtrert = _filter.Filter(data)
      → _exporter.Export(filtrert)
```

---

## Strategier

### Filterstrategier

| Strategi | Beskrivelse |
|----------|-------------|
| `AllRecordsFilter` | Ingen filtrering — alle poster inkluderes |
| `TopPerformersFilter` | Bare poster over en gitt beløpsgrense |
| `CategoryFilter` | Bare poster fra en spesifikk kategori |

### Eksportstrategier

| Strategi | Utdataformat |
|----------|-------------|
| `CsvExportStrategy` | Kommaseparert tekst |
| `JsonExportStrategy` | JSON-array |
| `MarkdownExportStrategy` | Markdown-tabell |

---

## Hva du lærer her

- **Komposisjon av strategier**: to uavhengige strategidimensjoner kombineres i én kontekst. Valget av filter er uavhengig av valget av eksportformat — alle kombinasjoner fungerer.
- **Strategier med ulik returtype**: filter returnerer `IEnumerable<SalesRecord>`, eksporter returnerer `string`. Begge er strategier, men med helt ulik signatur.
- **Åpen/lukket-prinsippet i praksis**: å legge til et nytt eksportformat (f.eks. `ExcelExportStrategy`) krever null endringer i `ReportGenerator` eller filterstategiene.
- **Kjøretidskonfigurasjon**: begge strategiene kan byttes uavhengig av hverandre mens applikasjonen kjører.

---

## Nøkkelpunkt

`ReportGenerator.Generate()` gjør to ting i rekkefølge: filtrer, deretter eksporter. Den vet ingenting om *hva* som filtreres eller *hvordan* det eksporteres. Det er strategienes jobb.

Antall mulige kombinasjoner med `n` filterstrategier og `m` eksportstrategier er `n × m` — men du trenger bare `n + m` klasser, ikke `n × m`. Det er verdien av komposisjon.

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/ReportExport.cs
```

### Frontend (React/TypeScript)
```bash
cd frontend/ReportExport
npm install
npm run dev
```
