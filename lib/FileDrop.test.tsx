import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import FileDrop from "./FileDrop";
import { csvFile, orderSchema, validCsv } from "./test/schema";

async function pickFile(file: File) {
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, file);
}

const uploadButton = () => screen.getByRole("button", { name: "Upload" });

describe("FileDrop", () => {
    it("disables Upload until a file is chosen", () => {
        render(<FileDrop FileSchema={orderSchema} uploadFunc={vi.fn()} />);

        expect(uploadButton()).toBeDisabled();
    });

    it("shows a green tick after a valid file is uploaded", async () => {
        const uploadFunc = vi.fn();
        render(<FileDrop FileSchema={orderSchema} uploadFunc={uploadFunc} />);

        await pickFile(csvFile(validCsv));
        await userEvent.click(uploadButton());

        expect(await screen.findByRole("img", { name: "Uploaded" })).toBeInTheDocument();
        expect(uploadFunc).toHaveBeenCalledTimes(1);
        expect(uploadButton()).toBeDisabled();
    });

    it("lists validation errors and does not call uploadFunc", async () => {
        const uploadFunc = vi.fn();
        render(<FileDrop FileSchema={orderSchema} uploadFunc={uploadFunc} />);

        await pickFile(csvFile(["name,price,ordered_on", "Alpha,2,2026-01-03"].join("\n")));
        await userEvent.click(uploadButton());

        expect(await screen.findByText("Following columns are missing: QUANTITY")).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Upload failed" })).toBeInTheDocument();
        expect(uploadFunc).not.toHaveBeenCalled();
    });

    it("shows the message of an Error thrown by uploadFunc", async () => {
        const uploadFunc = vi.fn(() => {
            throw new Error("Server is down");
        });
        render(<FileDrop FileSchema={orderSchema} uploadFunc={uploadFunc} />);

        await pickFile(csvFile(validCsv));
        await userEvent.click(uploadButton());

        expect(await screen.findByText("Server is down")).toBeInTheDocument();
        expect(uploadButton()).toBeEnabled();
    });

    it("treats a failed Response as an error", async () => {
        const uploadFunc = vi.fn(async () => new Response("nope", { status: 500, statusText: "Server Error" }));
        render(<FileDrop FileSchema={orderSchema} uploadFunc={uploadFunc} />);

        await pickFile(csvFile(validCsv));
        await userEvent.click(uploadButton());

        expect(await screen.findByText("Upload failed (500 Server Error)")).toBeInTheDocument();
    });

    it("removes the file when Remove is clicked", async () => {
        render(<FileDrop FileSchema={orderSchema} uploadFunc={vi.fn()} />);

        await pickFile(csvFile(validCsv));
        expect(screen.getByText("orders.csv")).toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Remove file" }));

        await waitFor(() => expect(screen.queryByText("orders.csv")).not.toBeInTheDocument());
        expect(uploadButton()).toBeDisabled();
    });
});
