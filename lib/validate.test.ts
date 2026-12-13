import { describe, expect, it } from "vitest";

import { csvFile, orderSchema, validCsv } from "./test/schema";
import { validateFile, validateHeaders, validateRows } from "./validate";

describe("validateHeaders", () => {
    it("passes when every required column is present", () => {
        expect(validateHeaders(["NAME", "QUANTITY", "PRICE", "ORDERED_ON"], orderSchema)).toEqual([]);
    });

    it("accepts an alias in place of the column name", () => {
        expect(validateHeaders(["NAME", "QUANTITY", "PRICE", "ORDER_DATE"], orderSchema)).toEqual([]);
    });

    it("reports missing required columns", () => {
        expect(validateHeaders(["NAME", "PRICE"], orderSchema)).toEqual([
            "Following columns are missing: QUANTITY, ORDERED_ON",
        ]);
    });
});

describe("validateRows", () => {
    it("checks each value against its column type", () => {
        const errors = validateRows(
            [
                { NAME: "Alpha", QUANTITY: "12", PRICE: "1.5", ORDERED_ON: "2026-01-03" },
                { NAME: "", QUANTITY: "abc", PRICE: "2", ORDERED_ON: "2026-02-31" },
            ],
            orderSchema,
        );

        expect(errors).toEqual([
            'Row 3 have invalid value: "" at column: "NAME"',
            'Row 3 have invalid value: "abc" at column: "QUANTITY"',
            'Row 3 have invalid value: "2026-02-31" at column: "ORDERED_ON"',
        ]);
    });

    it("ignores columns that are not in the schema", () => {
        expect(validateRows([{ EXTRA: "" }], orderSchema)).toEqual([]);
    });
});

describe("validateFile", () => {
    it("resolves with parsed data for a valid csv", async () => {
        const result = await validateFile(csvFile(validCsv), orderSchema);

        expect(result.headers).toEqual(["NAME", "QUANTITY", "PRICE", "ORDERED_ON"]);
        expect(result.rows).toHaveLength(3);
    });

    it("normalizes header names and resolves aliases", async () => {
        const csv = ["Name,Quantity,Price,Order Date", "Alpha,1,2,2026-01-03"].join("\n");
        const result = await validateFile(csvFile(csv), orderSchema);

        expect(result.headers).toEqual(["NAME", "QUANTITY", "PRICE", "ORDERED_ON"]);
    });

    it("rejects with the list of errors when a column is missing", async () => {
        const csv = ["name,price,ordered_on", "Alpha,2,2026-01-03"].join("\n");

        await expect(validateFile(csvFile(csv), orderSchema)).rejects.toEqual([
            "Following columns are missing: QUANTITY",
        ]);
    });

    it("rejects with row errors for bad values", async () => {
        const csv = ["name,quantity,price,ordered_on", "Alpha,x,2,2026-01-03"].join("\n");

        await expect(validateFile(csvFile(csv), orderSchema)).rejects.toEqual([
            'Row 2 have invalid value: "x" at column: "QUANTITY"',
        ]);
    });
});
