"use client";

import { useRef, useCallback, useState } from "react";
import type { Definition } from "../types";

const definitionCache = new Map<string, string>();

export function useDefinition() {
  const [definition, setDefinition] = useState<Definition | null>(null);
  const [loadingDefinition, setLoadingDefinition] = useState(false);
  const fetchingRef = useRef(false);

  const fetchDefinition = useCallback(async (word: string) => {
    const key = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!key) {
      setDefinition({ word, definition: "No definition found." });
      return;
    }

    if (definitionCache.has(key)) {
      setDefinition({ word, definition: definitionCache.get(key)! });
      return;
    }

    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoadingDefinition(true);

    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`
      );
      if (!res.ok) throw new Error("not found");
      const data = await res.json();
      const meaning = data[0]?.meanings?.[0]?.definitions?.[0]?.definition ?? "";
      const def = meaning || "No definition found.";
      definitionCache.set(key, def);
      setDefinition({ word, definition: def });
    } catch {
      definitionCache.set(key, "No definition found.");
      setDefinition({ word, definition: "No definition found." });
    } finally {
      fetchingRef.current = false;
      setLoadingDefinition(false);
    }
  }, []);

  const clearDefinition = useCallback(() => {
    setDefinition(null);
  }, []);

  return { definition, loadingDefinition, fetchDefinition, clearDefinition };
}
