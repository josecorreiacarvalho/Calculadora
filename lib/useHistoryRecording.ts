import { useState } from "react";
import { addHistory, type NewHistoryEntry } from "./history";
export function useHistoryRecording() {
  const [historyError, setHistoryError] = useState<string | null>(null);
  function record(entry: NewHistoryEntry) {
    void addHistory(entry).catch(() =>
      setHistoryError(
        "A conta foi calculada, mas não foi possível salvar no Histórico.",
      ),
    );
  }
  return {
    historyError,
    record,
    clearHistoryError: () => setHistoryError(null),
  };
}
