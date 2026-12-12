import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import "./FileDrop.css";
import { validateFile } from "./validate";
function StatusIcon({ status }) {
    const success = status === "success";
    const color = success ? "#16a34a" : "#dc2626";
    return (_jsx("svg", { className: "file-card-status", width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", "aria-label": success ? "Uploaded" : "Upload failed", role: "img", children: success ? (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "12", cy: "12", r: "10", stroke: color, strokeWidth: "2" }), _jsx("path", { d: "M7 12.5l3.2 3.2L17 9", stroke: color, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })] })) : (_jsxs(_Fragment, { children: [_jsx("path", { d: "M12 3.5 21.2 20H2.8L12 3.5Z", stroke: color, strokeWidth: "2", strokeLinejoin: "round" }), _jsx("path", { d: "M12 9.5v5", stroke: color, strokeWidth: "2", strokeLinecap: "round" }), _jsx("circle", { cx: "12", cy: "17", r: "1", fill: color })] })) }));
}
export default function FileDrop({ btnColor = "#555ab9", FileSchema, uploadFunc }) {
    const [file, setFile] = useState(null);
    const [uploaded, setUploaded] = useState(false);
    const [errors, setErrors] = useState([]);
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
        if (!file)
            return;
        try {
            await validateFile(file, FileSchema);
        }
        catch (err) {
            setUploaded(false);
            setErrors(Array.isArray(err) ? err : ["Could not upload the file"]);
            return;
        }
        try {
            const result = await uploadFunc();
            if (result instanceof Response && !result.ok) {
                throw new Error(`Upload failed (${result.status}${result.statusText ? ` ${result.statusText}` : ""})`);
            }
            setErrors([]);
            setUploaded(true);
        }
        catch (err) {
            setUploaded(false);
            setErrors(Array.isArray(err) ? err : [err instanceof Error ? err.message : "Could not upload the file"]);
        }
    };
    return (_jsxs("form", { className: "file-card", onSubmit: (event) => event.preventDefault(), children: [_jsxs("div", { ...getRootProps({ className: "dropzone" }), children: [_jsx("input", { ...getInputProps() }), _jsx("p", { className: "dropzone-title", children: isDragActive ? "Drop the file here" : "Drag a file here, or click to browse" })] }), file && (_jsxs("div", { className: "file-card-file", children: [_jsx("span", { className: "file-card-filename", children: file.name }), _jsxs("div", { className: "file-card-file-meta", children: [uploaded && _jsx(StatusIcon, { status: "success" }), errors.length > 0 && _jsx(StatusIcon, { status: "error" }), file && !uploaded && _jsxs("button", { type: "button", className: "file-card-remove", onClick: removeFileHandler, children: [_jsx("span", { className: "sr-only", children: "Remove file" }), _jsxs("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [_jsx("path", { d: "M18 6L6 18", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" }), _jsx("path", { d: "M6 6l12 12", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })] })] })] })] })), errors.length > 0 && (_jsx("ul", { className: "file-card-errors", children: errors.map((error) => (_jsx("li", { children: error }, error))) })), _jsx("div", { className: "file-card-actions", children: _jsx("button", { type: "button", className: "file-card-upload", onClick: upload, disabled: !file || uploaded, style: !file || uploaded ? undefined : { backgroundColor: btnColor }, children: "Upload" }) })] }));
}
