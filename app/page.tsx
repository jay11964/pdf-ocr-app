"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import PdfUploader from "./components/PdfUploader";

// Dynamically import PdfViewer to avoid SSR issues with PDF.js / Tesseract.js
const PdfViewer = dynamic(() => import("./components/PdfViewer"), { ssr: false });

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  function handleReset() {
    setSelectedFile(null);
  }

  return (
    <main className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-4 py-2 bg-white border-b shadow-sm">
        <h1 className="text-lg font-semibold text-gray-800">PDF Word Viewer</h1>
        {selectedFile && (
          <button
            onClick={handleReset}
            className="text-sm text-blue-600 hover:underline"
          >
            Upload new PDF
          </button>
        )}
      </header>

      <div className="flex-1 overflow-hidden">
        {!selectedFile ? (
          <PdfUploader onFileSelected={setSelectedFile} />
        ) : (
          <PdfViewer file={selectedFile} fileName={selectedFile.name} />
        )}
      </div>
    </main>
  );
}
