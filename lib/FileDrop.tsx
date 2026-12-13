import { useState } from "react";
import { useDropzone } from "react-dropzone";

import "./FileDrop.css";
import type { FileSchema } from "./types";
import { validateFile } from "./validate";

function StatusIcon({ status }: { status: "success" | "error" }) {
    const success = status === "success";
    const color = success ? "#16a34a" : "#dc2626";

    return (
        <svg
            className="file-card-status"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-label={success ? "Uploaded" : "Upload failed"}
            role="img"
        >
            {success ? (
                <>
                    <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
                    <path d="M7 12.5l3.2 3.2L17 9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </>
            ) : (
                <>
                    <path d="M12 3.5 21.2 20H2.8L12 3.5Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
                    <path d="M12 9.5v5" stroke={color} strokeWidth="2" strokeLinecap="round" />
                    <circle cx="12" cy="17" r="1" fill={color} />
                </>
            )}
        </svg>
    );
}

export default function FileDrop({ btnColor = "#555ab9", FileSchema, uploadFunc }: { btnColor?: string, FileSchema: FileSchema, uploadFunc: () => void | Promise<void | Response> }) {
    const [file, setFile] = useState<File | null>(null);
    const [uploaded, setUploaded] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    const { getRootProps, getInputProps, isDragActive, removeFile } = useDropzone({
        maxFiles: 1,
        onDrop: (incomingFiles) => {
            setFile(incomingFiles[0]);
            setUploaded(false);
            setErrors([]);
        },
    });

    const removeFileHandler = () => {
        if (file) {
            removeFile(file);
        }
        setFile(null);
        setUploaded(false);
        setErrors([]);
    };

    const upload = async () => {
        if (!file) return;
        try {
            await validateFile(file, FileSchema);
        } catch (err) {
            setUploaded(false);
            setErrors(Array.isArray(err) ? err : [err instanceof Error ? err.message : "Could not upload the file"]);
            return;
        }

        try {
            const result = await uploadFunc();
            if (result instanceof Response && !result.ok) {
                throw new Error(`Upload failed (${result.status}${result.statusText ? ` ${result.statusText}` : ""})`);
            }
            setErrors([]);
            setUploaded(true);
        } catch (err) {
            setUploaded(false);
            setErrors(Array.isArray(err) ? err : [err instanceof Error ? err.message : "Could not upload the file"]);
        }
    };

    return (
        <form className="file-card" onSubmit={(event) => event.preventDefault()}>
            <div {...getRootProps({ className: "dropzone" })}>
                <input {...getInputProps()} />
                <p className="dropzone-title">
                    {isDragActive ? "Drop the file here" : "Drag a file here, or click to browse"}
                </p>
            </div>
            {file && (
                <div className="file-card-file">
                    <span className="file-card-filename">{file.name}</span>
                    <div className="file-card-file-meta">
                        {uploaded && <StatusIcon status="success" />}
                        {errors.length > 0 && <StatusIcon status="error" />}
                        {file && !uploaded && <button type="button" className="file-card-remove" onClick={removeFileHandler}>
                            <span className="sr-only">Remove file</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                <path d="M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        </button>}
                    </div>
                </div>
            )}
            {errors.length > 0 && (
                <ul className="file-card-errors">
                    {errors.map((error) => (
                        <li key={error}>{error}</li>
                    ))}
                </ul>
            )}
            <div className="file-card-actions">
                <button
                    type="button"
                    className="file-card-upload"
                    onClick={upload}
                    disabled={!file || uploaded}
                    style={!file || uploaded ? undefined : { backgroundColor: btnColor }}
                >
                    Upload
                </button>
            </div>
        </form>
    );
}
