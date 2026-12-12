const validationEnum = {
    isValidNumber: "isValidNumber",
    isValidDate: "isValidDate",
    isValidString: "isValidString",
    isNotEmpty: "isNotEmpty",
} as const;

type ValidationRule = keyof typeof validationEnum;

export default validationEnum;
export type { ValidationRule };
