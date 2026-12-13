import { describe, expect, it } from "vitest";

import { isNotEmpty, isValidDate, isValidNumber, isValidString } from "./validators";

describe("isValidDate", () => {
    it.each(["2026-01-03", "20260103", "03/01/2026", "1/17/2026", "03-01-2026", " 2026-01-03 "])(
        "accepts %s",
        (value) => expect(isValidDate(value)).toBe(true),
    );

    it.each(["2026-02-31", "2026-02-29", "31/02/2026", "2026", "Feb 31, 2026", "2026-1-3", "", "   "])(
        "rejects %j",
        (value) => expect(isValidDate(value)).toBe(false),
    );

    it("accepts a real leap day", () => {
        expect(isValidDate("2024-02-29")).toBe(true);
    });

    it("accepts a valid Date and rejects an invalid one", () => {
        expect(isValidDate(new Date("2026-01-03"))).toBe(true);
        expect(isValidDate(new Date(NaN))).toBe(false);
    });
});

describe("isValidNumber", () => {
    it.each(["12", "1.25", "1,000", "0", "-5"])("accepts %s", (value) =>
        expect(isValidNumber(value)).toBe(true),
    );

    it.each(["abc", "12abc", ""])("rejects %j", (value) => expect(isValidNumber(value)).toBe(false));
});

describe("isValidString and isNotEmpty", () => {
    it("accepts text", () => {
        expect(isValidString("hello")).toBe(true);
        expect(isNotEmpty("hello")).toBe(true);
    });

    it("rejects empty values", () => {
        expect(isValidString("")).toBe(false);
        expect(isNotEmpty("")).toBe(false);
        expect(isNotEmpty(null)).toBe(false);
        expect(isNotEmpty(undefined)).toBe(false);
    });
});
