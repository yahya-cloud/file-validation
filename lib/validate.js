import { formatParsedData, getParsedData } from "./parse";
import { runValidationRules } from "./validators";
function validateFile(file, FileSchemas) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsArrayBuffer(file);
        reader.onload = () => {
            try {
                const parsedData = getParsedData(reader.result, file.name.split('.').pop());
                const formatedData = formatParsedData(parsedData, FileSchemas);
                const errors = [
                    ...validateHeaders(formatedData.headers, FileSchemas),
                    ...validateRows(formatedData.rows, FileSchemas),
                ];
                if (errors.length > 0) {
                    reject(errors);
                    return;
                }
                resolve({ ...formatedData });
            }
            catch (err) {
                reject(err);
            }
        };
        reader.onerror = () => {
            reject(reader.error);
        };
    });
}
function validateHeaders(fileHeaders, FileSchema) {
    const errors = [];
    const missingHeaders = Object.keys(FileSchema).filter((header) => {
        if (!Object.values(FileSchema).find((item) => item.name === header)?.required)
            return false;
        // Check the canonical name first
        if (fileHeaders.includes(header))
            return false;
        // Then check aliases
        const aliases = Object.values(FileSchema).find((item) => item.name === header)?.aliases ?? [header];
        return !aliases.some((alias) => fileHeaders.includes(alias));
    });
    if (missingHeaders.length > 0) {
        errors.push(`Following columns are missing: ${missingHeaders.join(', ')}`);
    }
    return errors;
}
function validateRows(rows, FileSchema) {
    const errors = [];
    rows.forEach((row, rowIdx) => {
        for (const [key, value] of Object.entries(row)) {
            const column = FileSchema[key] ?? Object.values(FileSchema).find((item) => item.name === key);
            if (!column || column.valdfunc.length === 0)
                continue;
            const passed = runValidationRules(column.valdfunc, value);
            if (!passed) {
                // +2 because the first row is the header and indexes start at 0
                errors.push(`Row ${rowIdx + 2} have invalid value: "${String(value).slice(0, 10)}" at column: "${key}"`);
            }
        }
    });
    return errors;
}
export { validateFile, validateHeaders, validateRows };
