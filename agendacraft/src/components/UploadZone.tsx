import React, { useState, useRef } from "react";
import { Upload, FileText, X, AlertCircle, Image as ImageIcon } from "lucide-react";

interface UploadZoneProps {
  onFileLoaded: (payload: { fileData: string; fileName: string; fileType: string; fileSize: number } | null) => void;
  selectedFile: { fileName: string; fileSize: number; fileType: string } | null;
}

export default function UploadZone({ onFileLoaded, selectedFile }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
      "application/pdf",
      "text/plain",
      "text/markdown",
      "image/png",
      "image/jpeg",
      "image/jpg"
    ];

    const hasValidExtension = 
      file.name.endsWith(".docx") || 
      file.name.endsWith(".pdf") || 
      file.name.endsWith(".txt") || 
      file.name.endsWith(".md") ||
      file.name.endsWith(".png") ||
      file.name.endsWith(".jpg") ||
      file.name.endsWith(".jpeg");

    if (!allowedTypes.includes(file.type) && !hasValidExtension) {
      setError("Supported formats: .docx, .pdf, .txt, .md, or images (.png, .jpg)");
      return;
    }

    // Limit to 10MB
    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Extract only the base64 part
      const base64Data = result.split(",")[1] || result;
      
      onFileLoaded({
        fileData: base64Data,
        fileName: file.name,
        fileType: file.type || getFallbackMimeType(file.name),
        fileSize: file.size
      });
    };
    reader.onerror = () => {
      setError("Error reading your file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const getFallbackMimeType = (filename: string): string => {
    if (filename.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (filename.endsWith(".pdf")) return "application/pdf";
    if (filename.endsWith(".md")) return "text/markdown";
    if (filename.endsWith(".txt")) return "text/plain";
    if (filename.endsWith(".png")) return "image/png";
    return "image/jpeg";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const isImage = selectedFile?.fileType.startsWith("image/");

  return (
    <div className="w-full" id="upload-zone-container">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        accept=".docx,.pdf,.txt,.md,.png,.jpg,.jpeg"
      />

      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
          className={`relative group border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[220px] ${
            isDragActive
              ? "border-indigo-500 bg-indigo-50/50 scale-[0.99]"
              : "border-slate-200 bg-white hover:border-indigo-400 hover:bg-slate-50/50"
          }`}
        >
          <div className="p-4 bg-indigo-50 rounded-2xl group-hover:bg-indigo-100/80 transition-colors duration-300 text-indigo-600 mb-4">
            <Upload className="w-8 h-8 stroke-[1.5]" />
          </div>

          <p className="text-sm font-medium text-slate-700">
            Drag & drop your document here, or <span className="text-indigo-600 font-semibold group-hover:text-indigo-700">browse</span>
          </p>
          <p className="text-xs text-slate-400 mt-2 font-light">
            Supports Word (.docx), PDF, Text (.txt, .md), and Meeting Board images
          </p>
          <p className="text-xs text-slate-300 mt-1 font-light">
            Max file size: 10MB
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-xs text-rose-600 bg-rose-50 px-3 p-1.5 rounded-lg border border-rose-100">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{error}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between border border-slate-200 rounded-xl p-4 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-lg">
              {isImage ? (
                <ImageIcon className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-slate-800 max-w-[200px] sm:max-w-xs truncate">
                {selectedFile.fileName}
              </p>
              <p className="text-xs text-slate-400 font-mono">
                {formatFileSize(selectedFile.fileSize)} • {selectedFile.fileType.split("/")[1]?.toUpperCase() || "DOC"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFileLoaded(null);
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-all"
            title="Remove document"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
