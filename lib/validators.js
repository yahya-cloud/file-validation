import validationEnum from "./enum";
function cleanNumberString(val) {
    return val.replace(/[,\.]/g, '');
}
function getDateString_YYYYMMDD(val) {
    return String(val).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
}
function getDateString_DD_MM_YYYY(val) {
    return String(val).replace(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/, '$3-$2-$1');
}
function cleanString(val) {
    return val.replace(/[,\.]/g, '');
}
function isNotEmpty(value) {
    if (value === null || value === undefined) {
        return false;
    }
    if (typeof value == 'string' && value.length <= 0) {
        return false;
    }
    return true;
}
function isValidNum(val) {
    if (typeof val === 'string') {
        val = cleanNumberString(val);
    }
    return !isNaN(Number(val));
}
function isValidNumber(val) {
    if (!isNotEmpty(val))
        return false;
    return isValidNum(val);
}
function isValidString(val) {
    return isNotEmpty(val);
}
const validationFunctions = {
    [validationEnum.isValidNumber]: isValidNumber,
    [validationEnum.isValidDate]: (val) => isNotEmpty(val) && isValidDate(val),
    [validationEnum.isValidString]: isValidString,
    [validationEnum.isNotEmpty]: isNotEmpty,
};
function runValidationRules(rules, value) {
    return rules.every((rule) => validationFunctions[rule](value));
}
function isValidDate(val) {
    let date = new Date(val);
    // If date is in format YYYYMMDD
    if (isNaN(date.getDate())) {
        date = new Date(getDateString_YYYYMMDD(val));
        // If date is in format DD/MM/YYYY
        if (isNaN(date.getDate())) {
            date = new Date(getDateString_DD_MM_YYYY(val));
        }
    }
    return !isNaN(date.getDate());
}
function buildValidationFunction(colType, defaultValue) {
    switch (colType) {
        case 'number':
            return (val) => isNotEmpty(val) && isValidNum(val);
        case 'date':
            return (val) => isNotEmpty(val) && isValidDate(val);
        case 'string':
            if (defaultValue === '') {
                return () => true;
            }
            return (val) => isNotEmpty(val);
        default:
            return (val) => isNotEmpty(val);
    }
}
export { cleanNumberString, getDateString_YYYYMMDD, getDateString_DD_MM_YYYY, cleanString, isNotEmpty, isValidNum, isValidNumber, isValidString, isValidDate, runValidationRules, buildValidationFunction };
