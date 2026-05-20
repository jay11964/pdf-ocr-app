"use client";

import type { OcrStatus } from "../types";

interface Props {
  currentPage: number;
  totalPages: number;
  ocrStatus: OcrStatus;
  ocrProgress: number;
  fileName: string;
}

export default function StatusBar({
  currentPage,
  totalPages,
  ocrStatus,
  ocrProgress,
  fileName,
}: Props) {
  const statusText: Record<OcrStatus, string> = {
    idle: "Waiting",
    running: `OCR running… ${ocrProgress}%`,
    done: "OCR done",
    error: "OCR error",
  };

  const statusColor: Record<OcrStatus, string> = {
    idle: "text-gray-400",
    running: "text-yellow-500",
    done: "text-green-600",
    error: "text-red-500",
  };

  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-gray-100 border-t text-sm text-gray-600 flex-wrap">
      <span className="font-medium truncate max-w-xs">{fileName}</span>
      <span>
        Page {currentPage} / {totalPages}
      </span>
      <span className={statusColor[ocrStatus]}>{statusText[ocrStatus]}</span>
    </div>
  );
}
