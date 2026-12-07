export type NumberBase = 2 | 8 | 10 | 16;
export type BitOperation =
  | "+"
  | "−"
  | "×"
  | "÷"
  | "AND"
  | "OR"
  | "XOR"
  | "<<"
  | ">>";
export const UINT64_MAX = (1n << 64n) - 1n;
export function parseUnsigned(text: string, base: NumberBase): bigint {
  if (!text) return 0n;
  let result = 0n;
  for (const character of text.toUpperCase()) {
    const digit = "0123456789ABCDEF".indexOf(character);
    if (digit < 0 || digit >= base)
      throw new Error("Dígito inválido para esta base.");
    result = result * BigInt(base) + BigInt(digit);
    if (result > UINT64_MAX)
      throw new Error("Limite de 64 bits sem sinal atingido.");
  }
  return result;
}
export function convertUnsigned(value: bigint, base: NumberBase) {
  return value.toString(base).toUpperCase();
}
export function operateBits(
  left: bigint,
  right: bigint,
  operation: BitOperation,
): bigint {
  let result: bigint;
  switch (operation) {
    case "+":
      result = left + right;
      break;
    case "−":
      result = left - right;
      break;
    case "×":
      result = left * right;
      break;
    case "÷":
      if (!right) throw new Error("Não é possível dividir por zero.");
      result = left / right;
      break;
    case "AND":
      return left & right;
    case "OR":
      return left | right;
    case "XOR":
      return left ^ right;
    case "<<":
    case ">>":
      if (right > 63n)
        throw new Error("O deslocamento aceita de 0 a 63 posições.");
      return operation === "<<" ? (left << right) & UINT64_MAX : left >> right;
  }
  if (result < 0n || result > UINT64_MAX)
    throw new Error("Resultado fora do intervalo de 64 bits sem sinal.");
  return result;
}
export type ProgrammerState = {
  digits: string;
  base: NumberBase;
  pending: { left: bigint; operation: BitOperation; entered: boolean } | null;
  replace: boolean;
  equation: string;
  error: string | null;
};
export const initialProgrammerState: ProgrammerState = {
  digits: "0",
  base: 10,
  pending: null,
  replace: false,
  equation: "",
  error: null,
};
export function changeBase(
  state: ProgrammerState,
  base: NumberBase,
): ProgrammerState {
  return {
    ...state,
    base,
    digits: convertUnsigned(parseUnsigned(state.digits, state.base), base),
    error: null,
  };
}
const operations = new Set([
  "+",
  "−",
  "×",
  "÷",
  "AND",
  "OR",
  "XOR",
  "<<",
  ">>",
]);
export function pressProgrammerKey(
  state: ProgrammerState,
  key: string,
): ProgrammerState {
  if (key === "CLEAR") return { ...initialProgrammerState, base: state.base };
  try {
    if (/^[0-9A-F]{1,2}$/.test(key)) {
      if (
        [...key].some((char) => "0123456789ABCDEF".indexOf(char) >= state.base)
      )
        return state;
      const digits = (
        state.replace || state.error ? key : state.digits + key
      ).replace(/^0+(?=.)/, "");
      parseUnsigned(digits, state.base);
      return {
        ...state,
        digits,
        pending: state.pending ? { ...state.pending, entered: true } : null,
        replace: false,
        equation: "",
        error: null,
      };
    }
    if (key === "⌫")
      return {
        ...state,
        digits: state.replace ? "0" : state.digits.slice(0, -1) || "0",
        pending: state.pending ? { ...state.pending, entered: true } : null,
        replace: false,
        equation: "",
        error: null,
      };
    const value = parseUnsigned(state.digits, state.base);
    if (key === "NOT")
      return {
        ...state,
        digits: convertUnsigned(value ^ UINT64_MAX, state.base),
        pending: state.pending ? { ...state.pending, entered: true } : null,
        replace: true,
        equation: `NOT ${state.digits} · base ${state.base}`,
        error: null,
      };
    if (operations.has(key)) {
      if (state.pending && !state.pending.entered)
        return {
          ...state,
          pending: { ...state.pending, operation: key as BitOperation },
          error: null,
        };
      const left = state.pending
        ? operateBits(state.pending.left, value, state.pending.operation)
        : value;
      return {
        ...state,
        digits: convertUnsigned(left, state.base),
        pending: { left, operation: key as BitOperation, entered: false },
        replace: true,
        equation: `${convertUnsigned(left, state.base)} ${key}`,
        error: null,
      };
    }
    if (key === "=" && state.pending) {
      if (!state.pending.entered) throw new Error("Digite o segundo valor.");
      const result = operateBits(
        state.pending.left,
        value,
        state.pending.operation,
      );
      return {
        ...state,
        digits: convertUnsigned(result, state.base),
        equation: `${convertUnsigned(state.pending.left, state.base)} ${state.pending.operation} ${state.digits} = · base ${state.base}`,
        pending: null,
        replace: true,
        error: null,
      };
    }
    return state;
  } catch (e) {
    return {
      ...state,
      error: e instanceof Error ? e.message : "Operação inválida.",
    };
  }
}
