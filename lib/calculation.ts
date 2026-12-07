// No eval: only numbers and the operators implemented below are accepted.
type Value = { number: number; percent: boolean };
export function calculate(expression: string): number {
  const text = expression
    .replace(/,/g, ".")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s/g, "");
  if (!text || text.length > 160) throw new Error("Complete a conta.");
  const tokens =
    text.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[+\-*/()%]/g) ?? [];
  if (tokens.join("") !== text) throw new Error("Conta inválida.");
  let index = 0;
  const checked = (number: number) => {
    if (!Number.isFinite(number)) throw new Error("Resultado fora do limite.");
    return number;
  };
  function primary(): Value {
    const token = tokens[index++];
    let value: Value;
    if (token === "+" || token === "-") {
      value = primary();
      value = {
        ...value,
        number: token === "-" ? -value.number : value.number,
      };
    } else if (token === "(") {
      value = sum();
      if (tokens[index++] !== ")") throw new Error("Feche os parênteses.");
    } else if (token && /^(?:\d|\.)/.test(token))
      value = { number: checked(Number(token)), percent: false };
    else throw new Error("Complete a conta.");
    if (tokens[index] === "%") {
      index++;
      value = { number: value.number / 100, percent: true };
    }
    return value;
  }
  function product(): Value {
    let value = primary();
    while (tokens[index] === "*" || tokens[index] === "/") {
      const operator = tokens[index++];
      const right = primary();
      if (operator === "/" && right.number === 0)
        throw new Error("Não é possível dividir por zero.");
      value = {
        number: checked(
          operator === "*"
            ? value.number * right.number
            : value.number / right.number,
        ),
        percent: false,
      };
    }
    return value;
  }
  function sum(): Value {
    let value = product();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const right = product();
      // Calculator convention: 200 + 10% = 220; 200 × 10% = 20.
      const amount = right.percent ? value.number * right.number : right.number;
      value = {
        number: checked(
          operator === "+" ? value.number + amount : value.number - amount,
        ),
        percent: false,
      };
    }
    return value;
  }
  const result = sum().number;
  if (index !== tokens.length) throw new Error("Conta inválida.");
  return Object.is(result, -0) ? 0 : checked(result);
}
export function formatResult(value: number): string {
  if (!Number.isFinite(value)) throw new Error("Resultado fora do limite.");
  return Number(value.toPrecision(12)).toString().replace(".", ",");
}
export type CalculatorState = {
  expression: string;
  solved: boolean;
  equation: string;
  error: string | null;
};
export const initialCalculatorState: CalculatorState = {
  expression: "",
  solved: false,
  equation: "",
  error: null,
};
function invertLastNumber(expression: string) {
  const match = /((?:\d+(?:,\d*)?|,\d+)(?:e[+-]?\d+)?)$/.exec(expression);
  if (!match) return expression;
  const prefix = expression.slice(0, match.index);
  if (
    /[-−]$/.test(prefix) &&
    (prefix.length === 1 || /[+−×÷(\-]$/.test(prefix.slice(0, -1)))
  )
    return prefix.slice(0, -1) + match[1];
  return prefix + `−${match[1]}`;
}
export function pressCalculatorKey(
  state: CalculatorState,
  key: string,
): CalculatorState {
  if (key === "C") return { ...initialCalculatorState };
  if (key === "=") {
    try {
      if (!state.expression || state.solved) return state;
      return {
        expression: formatResult(calculate(state.expression)),
        equation: state.expression,
        solved: true,
        error: null,
      };
    } catch (e) {
      return {
        ...state,
        error: e instanceof Error ? e.message : "Conta inválida.",
      };
    }
  }
  let expression = state.expression;
  if (key === "⌫")
    return {
      expression: expression.slice(0, -1),
      equation: "",
      solved: false,
      error: null,
    };
  if (/^\d$/.test(key)) {
    if (state.solved || state.error) expression = "";
    // Replace a lone zero at the beginning of an operand.
    if (/(^|[+−×÷(])0$/.test(expression)) expression = expression.slice(0, -1);
    expression += /[)%]$/.test(expression) ? `×${key}` : key;
  } else if (key === ",") {
    if (state.solved || state.error) expression = "";
    const last =
      /[\d,e.+-]+$/
        .exec(expression)?.[0]
        .split(/[+−×÷]/)
        .at(-1) ?? "";
    if (/[,e]/.test(last) || /[)%]$/.test(expression)) return state;
    expression += /\d$/.test(expression) ? "," : "0,";
  } else if (key === "±") {
    expression = expression ? invertLastNumber(expression) : "−";
  } else if (key === "%") {
    if (!/[\d)]$/.test(expression)) return state;
    expression += "%";
  } else if (["+", "−", "×", "÷"].includes(key)) {
    if (!expression) {
      if (key !== "−") return state;
      expression = "−";
    } else if (/[+−×÷]$/.test(expression)) {
      if (key === "−" && /[×÷]$/.test(expression)) expression += key;
      else expression = expression.replace(/[+−×÷]+$/, key);
    } else expression += key;
  } else return state;
  if (expression.length > 128)
    return { ...state, error: "Limite de caracteres atingido." };
  return { expression, equation: "", solved: false, error: null };
}
