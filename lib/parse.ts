import * as XLSX from 'xlsx';
import type { FileSchema, ParsedFileData, RowType } from './types';

function getParsedData(
    dataBuffer: ArrayBuffer,
    fileType: string | undefined,
): { headers: string[]; rows: unknown[][] } {
    const workbook = XLSX.read(dataBuffer, {
        dense: true,
        cellDates: true,
        // Keep CSV cells as typed. Without this, "1/3/2026" is guessed as a Date.
        raw: true,
    });

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    const jsonData = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
        header: 1,
        defval: '',
    });

    if (fileType === 'xlsx') {
        const headers = parseByCustomDelimiter(jsonData[0], ';') as string[];
        const rows = jsonData.slice(1).map((row) => parseByCustomDelimiter(row, ';'));

        return { headers, rows };
    }

    return { headers: jsonData[0] as string[], rows: jsonData.slice(1) };
}


function parseByCustomDelimiter(row: unknown[], delimiter: string): unknown[] {
    const formatedArray: unknown[] = [];

    row.forEach((cell) => {
        if (String(cell).includes(delimiter)) {
            String(cell).split(delimiter).forEach((val) => formatedArray.push(val));
        } else {
            formatedArray.push(cell);
        }
    });

    return formatedArray;
}

function resolveAliasedHeaders(headers: string[], FileSchema: FileSchema): string[] {
    // Build a reverse map: alias → canonical name
    const aliasToCanonical: Record<string, string> = {};
    for (const [canonical, item] of Object.entries(FileSchema)) {
        const aliases = item.aliases ?? [canonical];
        for (const alias of aliases) {
            aliasToCanonical[alias] = canonical;
        }
    }

    return headers.map((h) => aliasToCanonical[h] ?? h);
}


function formatHeaders(headers: string[]): string[] {
    return headers.map((header) =>
        String(header)
            .trim()
            .toUpperCase()
            .replace(/[^\w\s]/g, '')
            .replace(/ /g, '_')
    );
}

function toDateString(date: Date): string {
    if (isNaN(date.getTime())) return '';
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function formatRows(headers: string[], rows: unknown[][]): RowType[] {
    const updatedRows = rows.map((row) => {
        const obj: RowType = {};
        headers.forEach((header: string, index: number) => {
            const cell = row[index];
            obj[header] = cell instanceof Date
                ? toDateString(cell)
                // eslint-disable-next-line no-control-regex
                : String(cell).replace(/[^\x00-\x7F]/g, '');
        });
        return obj;
    });

    return updatedRows;
}

function formatParsedData(
    parsedData: {
        headers: string[];
        rows: unknown[][];
    },
    FileSchema: FileSchema
): ParsedFileData {
    let formatedHeaders = formatHeaders(parsedData.headers);
    // Resolve any aliased column names to their canonical schema keys
    formatedHeaders = resolveAliasedHeaders(formatedHeaders, FileSchema);
    const formatedRows = formatRows(formatedHeaders, parsedData.rows);

    return { headers: formatedHeaders, rows: formatedRows };
}

export {
    getParsedData,
    parseByCustomDelimiter,
    resolveAliasedHeaders,
    formatHeaders,
    formatRows,
    formatParsedData
}
