import * as XLSX from 'xlsx';
import type { ColumnType, FileSchema, ParsedFileData, RowType } from './types';

function getParsedData(dataBuffer: ArrayBuffer, fileType: string | undefined) {
    const workbook = XLSX.read(dataBuffer, {
        dense: true,
        cellDates: true,
    });

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, {
        header: 1,
        defval: '',
    });

    if (fileType === 'xlsx') {
        const headers = parseByCustomDelimiter(jsonData[0], ';');
        const rows = jsonData.slice(1).map((row) => parseByCustomDelimiter(row, ';'));

        return { headers, rows };
    }

    return { headers: jsonData[0], rows: jsonData.slice(1) };
}


function parseByCustomDelimiter(row: any[], delimiter: string): any[] {
    const formatedArray: ColumnType[] = [];

    row.forEach((cell) => {
        if (String(cell).includes(delimiter)) {
            cell.split(delimiter).forEach((val: ColumnType) => formatedArray.push(val));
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

function formatRows(headers: string[], rows: any[], _FileSchema: FileSchema): RowType[] {
    const updatedRows = rows.map((row) => {
        const obj: any = {};
        headers.forEach((header: string, index: number) => {
            obj[header] = String(row[index]).replace(/[^\x00-\x7F]/g, '');
        });
        return obj;
    });

    return updatedRows;
}

function formatParsedData(
    parsedData: {
        headers: string[];
        rows: any[];
    },
    FileSchema: FileSchema
): ParsedFileData {
    let formatedHeaders = formatHeaders(parsedData.headers);
    // Resolve any aliased column names to their canonical schema keys
    formatedHeaders = resolveAliasedHeaders(formatedHeaders, FileSchema);
    const formatedRows = formatRows(formatedHeaders, parsedData.rows, FileSchema);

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
