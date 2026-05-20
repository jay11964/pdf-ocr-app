"use client";

import { useRef } from "react";

interface Props {
  onFileSelected: (file: File) => void;
}

export default function PdfUploader({ onFileSelected }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      onFileSelected(file);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div
        className="border-2 border-dashed border-gray-400 rounded-xl p-12 cursor-pointer hover:border-blue-500 transition-colors text-center"
        onClick={() => inputRef.current?.click()}
      >
        <p className="text-lg text-gray-600 mb-2">Drop a PDF here or click to upload</p>
        <p className="text-sm text-gray-400">Supports multi-page PDFs. OCR runs per page.</p>
        <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm">
          Choose PDF
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
