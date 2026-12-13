"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  FileImage,
  FileText,
  Trash2,
  UploadCloud,
} from "lucide-react";

interface TeacherMaterialsPanelProps {
  onRequestClearBoard: () => void;
  onSelectMaterialFile?: (file: File) => Promise<void>;
  lastQueuedFileName?: string | null;
  progressLabel?: string | null;
  isUploading?: boolean;
  uploadError?: string | null;
}

const ACCEPTED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "application/pdf",
]);

function isSupportedMaterialFile(file: File): boolean {
  if (ACCEPTED_TYPES.has(file.type)) return true;
  return /\.(png|jpe?g|pdf)$/i.test(file.name);
}

export function TeacherMaterialsPanel({
  onRequestClearBoard,
  onSelectMaterialFile,
  lastQueuedFileName,
  progressLabel,
  isUploading = false,
  uploadError,
}: TeacherMaterialsPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  function handleIncomingFile(file: File | undefined) {
    if (!file) return;
    setErrorMessage("");

    if (!isSupportedMaterialFile(file)) {
      setErrorMessage("Please upload a .png, .jpg, or .pdf worksheet.");
      return;
    }

    void onSelectMaterialFile?.(file);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    handleIncomingFile(file);
    // Reset input so re-uploading the same file works smoothly
    e.target.value = "";
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleIncomingFile(file);
  }

  return (
    <section
      aria-label="Teacher study materials and board controls"
      className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-3 bg-slate-50/70"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Teacher Materials
          </span>
          <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
            PNG, JPG, PDF
          </span>
        </div>

        {/* Upload Material Dropzone / Button */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-3.5 text-center transition-colors ${
            isDragging
              ? "border-indigo-500 bg-indigo-50"
              : "border-slate-300 bg-white hover:border-indigo-400"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Upload study material"
          />

          <div className="flex flex-col items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">
                Drop worksheet here
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">
                Images &amp; multi-page PDFs lock to canvas
              </p>
            </div>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileImage className="h-4 w-4" aria-hidden="true" />
              Upload Material
            </button>
          </div>
        </div>

        {uploadError && (
          <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2 break-words">
            {uploadError}
          </p>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-2"
          >
            {errorMessage}
          </p>
        )}

        {lastQueuedFileName && !errorMessage && (
          <div className="flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs text-indigo-900">
            <FileText className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold truncate">{lastQueuedFileName}</p>
              <p className="text-[11px] text-indigo-700">
                Validated — canvas upload pipeline lands in Phase 4
              </p>
            </div>
          </div>
        )}
      </div>

      {isUploading && progressLabel && (
        <p className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl px-2.5 py-2" role="status">
          {progressLabel}
        </p>
      )}

      {/* Clear Board Button with Confirmation */}
      <button
        type="button"
        onClick={onRequestClearBoard}
        className="w-full h-11 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Clear Board
      </button>
    </section>
  );
}
