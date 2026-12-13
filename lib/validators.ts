import type { ColumnType } from "./types";


function cleanNumberString(val: string): string {
    return val.replace(/[,\.]/g, '');
}

function getDateString_YYYYMMDD(val: ColumnType) {
    return String(val).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
}

function getDateString_DD_MM_YYYY(val: ColumnType) {
    return String(val).replace(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/, '$3-$2-$1');
}

function cleanString(val: string): string {
    return val.replace(/[,\.]/g, '');
}

function isNotEmpty(value: any): boolean {
    if (value === null || value === undefined) {
        return false;
    }

    if (typeof value == 'string' && value.length <= 0) {
        return false;
    }

    return true;
}

function isValidNum(val: ColumnType): boolean {
    if (typeof val === 'string') {
        val = cleanNumberString(val);
    }

    return !isNaN(Number(val));
}

function isValidNumber(val: ColumnType): boolean {
    if (!isNotEmpty(val)) return false;
    return isValidNum(val);
}

function isValidString(val: ColumnType): boolean {
    return isNotEmpty(val);
}

function isCalendarDate(year: number, month: number, day: number): boolean {
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;

    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function isValidDate(val: ColumnType): boolean {
    if (val instanceof Date) {
        return !isNaN(val.getTime());
    }

    const text = String(val).trim();
    if (!text) return false;

    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (iso) {
        return isCalendarDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
    }

    const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(text);
    if (compact) {
        return isCalendarDate(Number(compact[1]), Number(compact[2]), Number(compact[3]));
    }

    const separated = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text);
    if (!separated) return false;

    const first = Number(separated[1]);
    const second = Number(separated[2]);
    const year = Number(separated[3]);

    return isCalendarDate(year, second, first) || isCalendarDate(year, first, second);
}

function runValidationRules(value: ColumnType): boolean {
    let passed = true;

    switch (typeof value) {
        case 'string':
            passed = passed && isValidString(value);
            break;
        case 'number':
            passed = passed && isValidNumber(value);
            break;
        case "object":
            passed = passed && isValidDate(value);
            break;  
    }

    return passed;
}

function buildValidationFunction(
    colType: 'number' | 'date' | 'string',
    defaultValue: null | boolean | string | number
): (val: ColumnType) => boolean {
    switch (colType) {
        case 'number':
            return (val: ColumnType) => isNotEmpty(val) && isValidNum(val);
        case 'date':
            return (val: ColumnType) => isNotEmpty(val) && isValidDate(val);
        case 'string':
            if (defaultValue === '') {
                return () => true;
            }
            return (val: ColumnType) => isNotEmpty(val);
        default:
            return (val: ColumnType) => isNotEmpty(val);
    }
}


export {
    cleanNumberString,
    getDateString_YYYYMMDD,
    getDateString_DD_MM_YYYY,
    cleanString,
    isNotEmpty,
    isValidNum,
    isValidNumber,
    isValidString,
    isValidDate,
    runValidationRules,
    buildValidationFunction
}