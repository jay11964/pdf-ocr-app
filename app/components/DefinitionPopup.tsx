"use client";

import type { OcrWord } from "../types";

interface Props {
  word: OcrWord;
  definition: string;
  loading: boolean;
  ocrSourceWidth: number;
  ocrSourceHeight: number;
  displayWidth: number;
  displayHeight: number;
  onClose: () => void;
}

export default function DefinitionPopup({
  word,
  definition,
  loading,
  ocrSourceWidth,
  ocrSourceHeight,
  displayWidth,
  displayHeight,
  onClose,
}: Props) {
  const scaleX = displayWidth / ocrSourceWidth;
  const scaleY = displayHeight / ocrSourceHeight;

  const left = word.x * scaleX;
  const top = (word.y + word.height) * scaleY + 4;

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        zIndex: 30,
        maxWidth: 280,
        minWidth: 160,
      }}
      className="bg-white border border-gray-300 rounded shadow-lg p-3 text-sm"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="font-semibold text-gray-800">{word.text}</span>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 ml-2 text-xs leading-none"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
      {loading ? (
        <p className="text-gray-400 italic">Loading…</p>
      ) : (
        <p className="text-gray-600 leading-snug">{definition}</p>
      )}
    </div>
  );
}
