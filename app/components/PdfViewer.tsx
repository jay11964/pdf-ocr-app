"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { OcrWord, OcrStatus } from "../types";
import { useOcrManager } from "../hooks/useOcrManager";
import { useDefinition } from "../hooks/useDefinition";
import WordInteractionLayer from "./WordInteractionLayer";
import PageNavigator from "./PageNavigator";
import StatusBar from "./StatusBar";

// PDF.js is loaded dynamically to avoid SSR issues
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfjs: any = null;

async function getPdfJs() {
  if (pdfjs) return pdfjs;
  const mod = await import("pdfjs-dist");
  // Worker is copied to /public so it's served at a known path
  mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  pdfjs = mod;
  return pdfjs;
}

const OCR_SCALE = 2.0;

interface Props {
  file: File;
  fileName: string;
}

export default function PdfViewer({ file, fileName }: Props) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // The rendered page image (data URL) and its OCR source dimensions
  const [pageImageUrl, setPageImageUrl] = useState<string>("");
  const [ocrSourceWidth, setOcrSourceWidth] = useState(0);
  const [ocrSourceHeight, setOcrSourceHeight] = useState(0);

  // Displayed size of the page image element
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 });

  const [words, setWords] = useState<OcrWord[]>([]);
  const [hoveredWord, setHoveredWord] = useState<OcrWord | null>(null);
  const [selectedWord, setSelectedWord] = useState<OcrWord | null>(null);

  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { ocrStatus, ocrProgress, runOcr, hasCachedResult, getCachedResult, clearCache } =
    useOcrManager();
  const { definition, loadingDefinition, fetchDefinition, clearDefinition } = useDefinition();

  // Measure displayed image size
  const measureDisplay = useCallback(() => {
    if (imgRef.current) {
      setDisplaySize({
        width: imgRef.current.offsetWidth,
        height: imgRef.current.offsetHeight,
      });
    }
  }, []);

  useEffect(() => {
    const obs = new ResizeObserver(measureDisplay);
    if (imgRef.current) obs.observe(imgRef.current);
    return () => obs.disconnect();
  }, [measureDisplay, pageImageUrl]);

  // Load PDF from file
  useEffect(() => {
    let cancelled = false;
    clearCache();
    setCurrentPage(1);
    setWords([]);
    setHoveredWord(null);
    setSelectedWord(null);
    clearDefinition();

    async function load() {
      const lib = await getPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const doc = await lib.getDocument({ data: arrayBuffer }).promise;
      if (cancelled) return;
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
    }
    load();
    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  // Render current page to canvas → image data URL
  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;

    async function renderPage() {
      const page = await pdfDoc.getPage(currentPage);
      const viewport = page.getViewport({ scale: OCR_SCALE });

      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d")!;
      await page.render({ canvasContext: ctx, viewport }).promise;

      if (cancelled) return;

      const dataUrl = canvas.toDataURL("image/png");
      setPageImageUrl(dataUrl);
      setOcrSourceWidth(viewport.width);
      setOcrSourceHeight(viewport.height);
    }
    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, currentPage]);

  // Run OCR after page renders
  useEffect(() => {
    if (!pageImageUrl || ocrSourceWidth === 0) return;

    // If cached, restore immediately
    if (hasCachedResult(currentPage)) {
      setWords(getCachedResult(currentPage)!);
      return;
    }

    runOcr(pageImageUrl, ocrSourceWidth, ocrSourceHeight, currentPage).then((result) => {
      setWords(result);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageImageUrl, ocrSourceWidth, ocrSourceHeight, currentPage]);

  // Clear selection when page changes
  useEffect(() => {
    setHoveredWord(null);
    setSelectedWord(null);
    clearDefinition();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  function handleSelect(word: OcrWord) {
    setSelectedWord(word);
    clearDefinition();
    fetchDefinition(word.text);
  }

  function handleCloseDefinition() {
    setSelectedWord(null);
    clearDefinition();
  }

  function goToPrev() {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  }
  function goToNext() {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  }

  if (!pdfDoc) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        Loading PDF…
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <PageNavigator
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={goToPrev}
        onNext={goToNext}
      />

      {/* Page display area */}
      <div className="flex-1 overflow-auto bg-gray-200 flex justify-center py-4">
        <div
          ref={containerRef}
          style={{ position: "relative", display: "inline-block" }}
        >
          {pageImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={pageImageUrl}
              alt={`Page ${currentPage}`}
              style={{ display: "block", maxWidth: "100%", maxHeight: "80vh" }}
              onLoad={measureDisplay}
            />
          )}
          {displaySize.width > 0 && displaySize.height > 0 && (
            <WordInteractionLayer
              words={words}
              hoveredWord={hoveredWord}
              selectedWord={selectedWord}
              definition={definition}
              loadingDefinition={loadingDefinition}
              ocrSourceWidth={ocrSourceWidth}
              ocrSourceHeight={ocrSourceHeight}
              displayWidth={displaySize.width}
              displayHeight={displaySize.height}
              onHover={setHoveredWord}
              onSelect={handleSelect}
              onCloseDefinition={handleCloseDefinition}
            />
          )}
        </div>
      </div>

      <StatusBar
        currentPage={currentPage}
        totalPages={totalPages}
        ocrStatus={ocrStatus as OcrStatus}
        ocrProgress={ocrProgress}
        fileName={fileName}
      />
    </div>
  );
}
