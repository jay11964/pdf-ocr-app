export interface OcrWord {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  pageNumber: number;
}

export interface RenderedPage {
  pageNumber: number;
  imageDataUrl: string;
  ocrSourceWidth: number;
  ocrSourceHeight: number;
  displayWidth: number;
  displayHeight: number;
  words: OcrWord[];
}

export type OcrStatus = "idle" | "running" | "done" | "error";

export interface DisplaySize {
  width: number;
  height: number;
}

export interface Definition {
  word: string;
  definition: string;
}
