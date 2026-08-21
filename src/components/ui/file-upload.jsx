import * as React from "react";
import { cn } from "../../utils/cn";
import { Upload } from "lucide-react";

function FileUpload({ onChange, accept, maxSize, className, ...props }) {
  const [dragActive, setDragActive] = React.useState(false);
  const [error, setError] = React.useState(null);
  const inputRef = React.useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file) => {
    if (accept) {
      const allowed = accept
        .split(",")
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean);
      const fileType = (file.type || "").toLowerCase();
      const fileName = (file.name || "").toLowerCase();
      const ok = allowed.some((a) => {
        if (a.startsWith(".")) return fileName.endsWith(a);
        if (a.endsWith("/*")) return fileType.startsWith(a.slice(0, -1));
        return fileType === a;
      });
      if (!ok) {
        setError(`Invalid file type (${file.type || "unknown"}). Accepted: ${accept}`);
        return false;
      }
    }
    if (maxSize && file.size > maxSize) {
      setError(`File too large. Max size: ${maxSize / 1024 / 1024}MB`);
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onChange?.(file);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        onChange?.(file);
      }
    }
  };

  return (
    <div
      className={cn(
        "relative rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors",
        dragActive && "border-primary-500 bg-primary-50",
        className
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      {...props}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept}
        onChange={handleChange}
      />
      <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
        <Upload className="w-8 h-8 text-gray-400 mb-2" />
        <p className="text-sm font-medium text-gray-700">
          Drop files here or click to upload
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {accept && `Accepted: ${accept}`}
          {maxSize && ` • Max: ${maxSize / 1024 / 1024}MB`}
        </p>
      </div>
      {error && (
        <p className="text-sm text-danger-600 text-center pb-4">{error}</p>
      )}
    </div>
  );
}

export { FileUpload };
