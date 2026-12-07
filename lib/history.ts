import AsyncStorage from "@react-native-async-storage/async-storage";
export type HistoryKind = "basic" | "scientific" | "programmer";
export type HistoryEntry = {
  id: string;
  createdAt: number;
  kind: HistoryKind;
  expression: string;
  result: string;
  detail?: string;
};
export type NewHistoryEntry = Omit<HistoryEntry, "id" | "createdAt">;
const KEY = "@calculadora/history-v1";
const LIMIT = 500;
let queue: Promise<unknown> = Promise.resolve();
let sequence = 0;
const listeners = new Set<() => void>();
async function readStored(): Promise<HistoryEntry[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  const rows: unknown = JSON.parse(raw);
  if (
    !Array.isArray(rows) ||
    rows.some(
      (row) =>
        !row ||
        typeof row.id !== "string" ||
        typeof row.createdAt !== "number" ||
        !["basic", "scientific", "programmer"].includes(row.kind) ||
        typeof row.expression !== "string" ||
        typeof row.result !== "string",
    )
  )
    throw new Error(
      "Não foi possível ler o Histórico salvo. Os dados foram preservados.",
    );
  return rows;
}
function write(transform: (rows: HistoryEntry[]) => HistoryEntry[]) {
  const operation = queue.then(async () => {
    const rows = transform(await readStored());
    await AsyncStorage.setItem(KEY, JSON.stringify(rows));
    for (const listener of listeners) listener();
  });
  queue = operation.catch(() => {});
  return operation;
}
export function addHistory(entry: NewHistoryEntry): Promise<void> {
  const record: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${++sequence}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: Date.now(),
  };
  return write((rows) => [record, ...rows].slice(0, LIMIT));
}
export async function getHistory() {
  await queue;
  return readStored();
}
export function removeHistory(ids: string[]) {
  const selected = new Set(ids);
  return write((rows) => rows.filter((row) => !selected.has(row.id)));
}
export function subscribeHistory(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
