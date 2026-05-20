"use client";

import { useCallback } from "react";
import type { OcrWord, Definition } from "../types";
import DefinitionPopup from "./DefinitionPopup";

interface Props {
  words: OcrWord[];
  hoveredWord: OcrWord | null;
  selectedWord: OcrWord | null;
  definition: Definition | null;
  loadingDefinition: boolean;
  ocrSourceWidth: number;
  ocrSourceHeight: number;
  displayWidth: number;
  displayHeight: number;
  onHover: (word: OcrWord | null) => void;
  onSelect: (word: OcrWord) => void;
  onCloseDefinition: () => void;
}

export default function WordInteractionLayer({
  words,
  hoveredWord,
  selectedWord,
  definition,
  loadingDefinition,
  ocrSourceWidth,
  ocrSourceHeight,
  displayWidth,
  displayHeight,
  onHover,
  onSelect,
  onCloseDefinition,
}: Props) {
  const scaleX = ocrSourceWidth > 0 ? displayWidth / ocrSourceWidth : 1;
  const scaleY = ocrSourceHeight > 0 ? displayHeight / ocrSourceHeight : 1;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (words.length === 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      // Convert display coords → OCR coords
      const ox = mx / scaleX;
      const oy = my / scaleY;

      let found: OcrWord | null = null;
      for (const w of words) {
        if (ox >= w.x && ox <= w.x + w.width && oy >= w.y && oy <= w.y + w.height) {
          found = w;
          break;
        }
      }
      onHover(found);
    },
    [words, scaleX, scaleY, onHover]
  );

  const handleMouseLeave = useCallback(() => {
    onHover(null);
  }, [onHover]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (hoveredWord) {
        onSelect(hoveredWord);
        e.stopPropagation();
      }
    },
    [hoveredWord, onSelect]
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        cursor: hoveredWord ? "pointer" : "default",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      {/* Hovered word box */}
      {hoveredWord && (
        <div
          style={{
            position: "absolute",
            left: hoveredWord.x * scaleX,
            top: hoveredWord.y * scaleY,
            width: hoveredWord.width * scaleX,
            height: hoveredWord.height * scaleY,
            border: "2px solid rgba(59,130,246,0.8)",
            backgroundColor: "rgba(59,130,246,0.18)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />
      )}

      {/* Selected word box (keep visible when popup open) */}
      {selectedWord && selectedWord !== hoveredWord && (
        <div
          style={{
            position: "absolute",
            left: selectedWord.x * scaleX,
            top: selectedWord.y * scaleY,
            width: selectedWord.width * scaleX,
            height: selectedWord.height * scaleY,
            border: "2px solid rgba(16,185,129,0.9)",
            backgroundColor: "rgba(16,185,129,0.15)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />
      )}

      {/* Definition popup */}
      {selectedWord && (definition || loadingDefinition) && (
        <DefinitionPopup
          word={selectedWord}
          definition={definition?.definition ?? ""}
          loading={loadingDefinition}
          ocrSourceWidth={ocrSourceWidth}
          ocrSourceHeight={ocrSourceHeight}
          displayWidth={displayWidth}
          displayHeight={displayHeight}
          onClose={onCloseDefinition}
        />
      )}
    </div>
  );
}
