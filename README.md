# file-validation

A React drop-zone card that checks a CSV file against a column schema before it runs your upload code. It currently supports CSV files only.

The user drops or picks one file, then clicks **Upload**. The component reads the file, checks the headers and every row against your schema, and calls `uploadFunc` only if everything passes. A green tick shows a successful upload; a red warning icon and a list of messages show what failed.

![Successful upload of sample.csv, with a green tick and a disabled Upload button](https://raw.githubusercontent.com/yahya-cloud/file-validation/main/assests/file_upload_component_success.png)

![Validation errors for sample.csv, with a warning icon and the list of failed checks](https://raw.githubusercontent.com/yahya-cloud/file-validation/main/assests/file_upload_component_error.png)

## Install

Install it with your project's package manager:

```bash
# npm
npm install file-validation

# Yarn
yarn add file-validation

# pnpm
pnpm add file-validation
```

`react` and `react-dom` 19 are peer dependencies, so your app must already have them installed.

The component's styles load automatically when you import it. You don't need to import a CSS file.

## Usage

```tsx
import { FileDrop, validationEnum, type FileSchema } from "file-validation";

const schema: FileSchema = {
  NAME: {
    name: "NAME",
    type: "string",
    required: true,
    valdfunc: [validationEnum.isNotEmpty, validationEnum.isValidString],
  },
  QUANTITY: {
    name: "QUANTITY",
    type: "number",
    required: true,
    valdfunc: [validationEnum.isNotEmpty, validationEnum.isValidNumber],
  },
  PRICE: {
    name: "PRICE",
    type: "number",
    required: true,
    valdfunc: [validationEnum.isNotEmpty, validationEnum.isValidNumber],
  },
  ORDERED_ON: {
    name: "ORDERED_ON",
    type: "date",
    required: true,
    aliases: ["ORDER_DATE", "DATE"],
    valdfunc: [validationEnum.isNotEmpty, validationEnum.isValidDate],
  },
};

export function OrdersUpload() {
  return (
    <FileDrop
      FileSchema={schema}
      uploadFunc={() => fetch("/api/orders/import", { method: "POST" })}
    />
  );
}
```

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `FileSchema` | `FileSchema` | Yes | The columns the file must contain and the checks for each one. |
| `uploadFunc` | `() => void \| Promise<void \| Response>` | Yes | Runs after the file passes validation. |
| `btnColor` | `string` | No | Background color of the **Upload** button. Defaults to `#555ab9`. |

The `FileSchema` prop name is capitalized. Pass it as `FileSchema={...}`, not `fileSchema`.

## Schema

`FileSchema` is an object keyed by column name. Each entry describes one column.

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Column name, in uppercase. Use the same value as the object key. |
| `type` | `"string" \| "number" \| "date"` | The kind of data in the column. |
| `required` | `boolean` | If `true`, the file must contain this column (or one of its aliases). |
| `aliases` | `string[]` (optional) | Other header names to accept for this column, in uppercase. |
| `valdfunc` | `ValidationRule[]` | Checks to run on every value in this column. |

### Header matching

Before checking, the component turns each header in the file into an uppercase key. It trims spaces, removes punctuation, and replaces spaces with underscores. A header written as `Ordered On` becomes `ORDERED_ON`.

Write schema names and aliases in that uppercase form.

### Validation rules

Add rules from `validationEnum` to a column's `valdfunc` array. Every rule in the array must pass for a value to be valid. A column with an empty array is not checked.

| Rule | Passes when the value is |
|---|---|
| `validationEnum.isNotEmpty` | not empty |
| `validationEnum.isValidString` | not empty |
| `validationEnum.isValidNumber` | not empty and a number. Commas and dots are ignored, so `1,000` passes. |
| `validationEnum.isValidDate` | not empty and a date, such as `2026-01-03`, `20260103`, or `03/01/2026` |

## Upload and errors

`uploadFunc` is called with no arguments. Read the file inside your own code if you need to send it.

The upload counts as failed if `uploadFunc`:

- throws an error, or returns a promise that rejects
- returns a `Response` whose status is not OK, such as a 400 or 500

`fetch` does not reject on a 400 or 500 by itself. Return the `Response` from `uploadFunc`, or throw an `Error` yourself, so the card can show the failure.

If you throw an `Error`, its message is shown in the card. If you throw an array of strings, each string is shown as a separate message.

## Supported files

The component currently reads `.csv` files only.

## Local development

```bash
yarn install
yarn storybook
```

Storybook opens at <http://127.0.0.1:6006/>. The component is under **Example / FileDrop**. Use `testdata/sample.csv` to try a file that passes the example schema.

To build the package into `dist`:

```bash
yarn build
```
