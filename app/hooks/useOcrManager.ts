"use client";

import { useRef, useCallback, useState } from "react";
import type { OcrWord, OcrStatus } from "../types";

// Module-level cache and singleton worker
const ocrCache = new Map<number, OcrWord[]>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let workerSingleton: any = null;
let workerPromise: Promise<unknown> | null = null;

async function getWorker() {
  if (workerSingleton) return workerSingleton;
  if (workerPromise) return workerPromise;

  workerPromise = (async () => {
    const { createWorker } = await import("tesseract.js");
    const w = await createWorker("eng", 1, { logger: () => {} });
    workerSingleton = w;
    return w;
  })();

  workerSingleton = await workerPromise;
  return workerSingleton;
}

export function useOcrManager() {
  const [ocrStatus, setOcrStatus] = useState<OcrStatus>("idle");
  const [ocrProgress, setOcrProgress] = useState(0);
  const runningRef = useRef(false);

  const hasCachedResult = useCallback((pageNumber: number) => {
    return ocrCache.has(pageNumber);
  }, []);

  const getCachedResult = useCallback((pageNumber: number): OcrWord[] | null => {
    return ocrCache.get(pageNumber) ?? null;
  }, []);

  const runOcr = useCallback(
    async (
      imageDataUrl: string,
      ocrSourceWidth: number,
      ocrSourceHeight: number,
      pageNumber: number
    ): Promise<OcrWord[]> => {
      if (ocrCache.has(pageNumber)) {
        setOcrStatus("done");
        return ocrCache.get(pageNumber)!;
      }

      if (runningRef.current) return [];

      runningRef.current = true;
      setOcrStatus("running");
      setOcrProgress(10);

      try {
        const worker = await getWorker();
        setOcrProgress(30);

        const result = await worker.recognize(imageDataUrl);
        setOcrProgress(90);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const words: OcrWord[] = result.data.words
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((w: any) => {
            const text = (w.text || "").trim();
            if (!text) return false;
            if (w.confidence < 30) return false;
            const bw = w.bbox.x1 - w.bbox.x0;
            const bh = w.bbox.y1 - w.bbox.y0;
            if (bw < 3 || bh < 3) return false;
            if (text.length === 1 && !/[a-zA-Z0-9]/.test(text)) return false;
            return true;
          })
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((w: any) => ({
            text: w.text.trim(),
            x: w.bbox.x0,
            y: w.bbox.y0,
            width: w.bbox.x1 - w.bbox.x0,
            height: w.bbox.y1 - w.bbox.y0,
            confidence: w.confidence,
            pageNumber,
          }));

        ocrCache.set(pageNumber, words);
        setOcrStatus("done");
        setOcrProgress(100);
        return words;
      } catch (e) {
        console.error("OCR error", e);
        setOcrStatus("error");
        return [];
      } finally {
        runningRef.current = false;
      }
    },
    []
  );

  const clearCache = useCallback(() => {
    ocrCache.clear();
  }, []);

  return { ocrStatus, ocrProgress, runOcr, hasCachedResult, getCachedResult, clearCache };
}
