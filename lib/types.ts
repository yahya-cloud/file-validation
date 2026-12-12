import type { ValidationRule } from "./enum";

type FileInfo = {
    category: string;
    data: any;
};

type ColumnType = string | number | Date;

type RowType = {
    [type: string]: ColumnType;
};

interface FileSchema {
    [type: string]: FileSchemaItem;
}  

interface FileSchemaItem {
    name: string;
    type: 'number' | 'date' | 'string'; // Adjust as needed for other types
    required: boolean;
    /** Accepted column name aliases (UPPER-CASED). If omitted, only `name` is accepted. */
    aliases?: string[];
    /** Checks to run for this column. Each entry is a key from `validationEnum`. */
    valdfunc: ValidationRule[];
}

/**
 * Column definition returned by the backend `GET /column-schemas` endpoint.
 * Does NOT include `valdfunc` — validation functions are built on the frontend.
 */
interface ColumnSchemaDTO {
    name: string;
    type: 'number' | 'date' | 'string';
    required: boolean;
    aliases?: string[];
}

interface FileTypeSchemaDTO {
    columns: ColumnSchemaDTO[];
}

interface ColumnSchemasResponse {
    master: FileTypeSchemaDTO;
    transactional: FileTypeSchemaDTO;
    forecast: FileTypeSchemaDTO;
}

interface ParsedFileData {
    headers: string[];
    rows: RowType[];
}

// S3
interface PresignedResponseBase {
    s3_key: string;
    expiration: number;
}

interface PresignedUploadUrlResponse extends PresignedResponseBase {
    upload_url: string;
}

interface PresignedDownloadUrlResponse extends PresignedResponseBase {
    download_url: string;
    s3_filename: string;
}

export type {
    FileSchemaItem,
    FileSchema,
    ColumnType,
    RowType,
    FileInfo,
    ParsedFileData,
    ColumnSchemaDTO,
    FileTypeSchemaDTO,
    ColumnSchemasResponse,
    PresignedResponseBase,
    PresignedUploadUrlResponse,
    PresignedDownloadUrlResponse
};
