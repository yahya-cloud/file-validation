import type { FileSchema } from "../types";

export const orderSchema: FileSchema = {
    NAME: { name: "NAME", type: "string", required: true },
    QUANTITY: { name: "QUANTITY", type: "number", required: true },
    PRICE: { name: "PRICE", type: "number", required: true },
    ORDERED_ON: { name: "ORDERED_ON", type: "date", required: true, aliases: ["ORDER_DATE"] },
};

export const validCsv = [
    "name,quantity,price,ordered_on",
    "Alpha Bolt,12,89,1/3/2026",
    "Beta Clamp,4,18.5,1/17/2026",
    "Copper Wire,100,0.75,2026-02-02",
].join("\n");

export const csvFile = (content: string, name = "orders.csv") =>
    new File([content], name, { type: "text/csv" });
