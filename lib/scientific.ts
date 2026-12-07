import { formatResult } from "./calculation";
export type AngleMode = "DEG" | "RAD";
type Value = { number: number; percent: boolean };
const functions = new Set([
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sqrt",
  "ln",
  "log",
  "abs",
  "exp",
  "pow10",
  "inv",
]);
function factorial(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 170)
    throw new Error("Fatorial aceita inteiros de 0 a 170.");
  let result = 1;
  for (let n = 2; n <= value; n++) result *= n;
  return result;
}
export function calculateScientific(
  expression: string,
  mode: AngleMode = "DEG",
): number {
  const text = expression
    .replace(/,/g, ".")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/\s/g, "");
  if (!text || text.length > 240) throw new Error("Complete a conta.");
  const tokens =
    text.match(
      /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|pow10|[a-z]+|[+\-*/^()%!]/g,
    ) ?? [];
  if (tokens.join("") !== text) throw new Error("Conta inválida.");
  let index = 0;
  const checked = (n: number) => {
    if (!Number.isFinite(n))
      throw new Error("Resultado fora dos números reais ou do limite.");
    return n;
  };
  const radians = (n: number) => (mode === "DEG" ? (n * Math.PI) / 180 : n);
  const angle = (n: number) => (mode === "DEG" ? (n * 180) / Math.PI : n);
  function apply(name: string, n: number) {
    switch (name) {
      case "sin": {
        const v = Math.sin(radians(n));
        return Math.abs(v) < 1e-15 ? 0 : v;
      }
      case "cos": {
        const v = Math.cos(radians(n));
        return Math.abs(v) < 1e-15 ? 0 : v;
      }
      case "tan":
        if (Math.abs(Math.cos(radians(n))) < 1e-12)
          throw new Error("Tangente indefinida para esse ângulo.");
        return Math.tan(radians(n));
      case "asin":
        if (Math.abs(n) > 1)
          throw new Error("Arco seno aceita valores entre −1 e 1.");
        return angle(Math.asin(n));
      case "acos":
        if (Math.abs(n) > 1)
          throw new Error("Arco cosseno aceita valores entre −1 e 1.");
        return angle(Math.acos(n));
      case "atan":
        return angle(Math.atan(n));
      case "sqrt":
        if (n < 0) throw new Error("Raiz de número negativo não é real.");
        return Math.sqrt(n);
      case "ln":
      case "log":
        if (n <= 0) throw new Error("Logaritmo exige um valor maior que zero.");
        return name === "ln" ? Math.log(n) : Math.log10(n);
      case "abs":
        return Math.abs(n);
      case "exp":
        return Math.exp(n);
      case "pow10":
        return 10 ** n;
      case "inv":
        if (n === 0) throw new Error("Não é possível dividir por zero.");
        return 1 / n;
      default:
        throw new Error("Função desconhecida.");
    }
  }
  function primary(): Value {
    const token = tokens[index++];
    let number: number;
    if (token === "(") {
      const value = sum();
      if (tokens[index++] !== ")") throw new Error("Feche os parênteses.");
      return value;
    }
    if (token === "pi") number = Math.PI;
    else if (token === "e") number = Math.E;
    else if (token && functions.has(token)) {
      if (tokens[index++] !== "(") throw new Error("Use parênteses na função.");
      const argument = sum();
      if (tokens[index++] !== ")") throw new Error("Feche os parênteses.");
      number = apply(token, argument.number);
    } else if (token && /^(?:\d|\.)/.test(token)) number = Number(token);
    else throw new Error("Complete a conta.");
    return { number: checked(number), percent: false };
  }
  function postfix(): Value {
    let value = primary();
    while (tokens[index] === "!" || tokens[index] === "%") {
      const operator = tokens[index++];
      value =
        operator === "!"
          ? { number: checked(factorial(value.number)), percent: false }
          : { number: value.number / 100, percent: true };
    }
    return value;
  }
  function power(): Value {
    const left = postfix();
    if (tokens[index] !== "^") return left;
    index++;
    const right = unary();
    if (left.number === 0 && right.number === 0)
      throw new Error("0 elevado a 0 é indeterminado.");
    return { number: checked(left.number ** right.number), percent: false };
  }
  function unary(): Value {
    if (tokens[index] === "+" || tokens[index] === "-") {
      const sign = tokens[index++];
      const value = unary();
      return { ...value, number: sign === "-" ? -value.number : value.number };
    }
    return power();
  }
  function startsValue(token: string | undefined) {
    return (
      !!token &&
      (/^(?:\d|\.)/.test(token) ||
        ["(", "pi", "e"].includes(token) ||
        functions.has(token))
    );
  }
  function product(): Value {
    let value = unary();
    while (
      tokens[index] === "*" ||
      tokens[index] === "/" ||
      startsValue(tokens[index])
    ) {
      const operator =
        tokens[index] === "*" || tokens[index] === "/" ? tokens[index++] : "*";
      const right = unary();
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
  return Object.is(result, -0) ? 0 : result;
}
function squareLastOperand(expression: string) {
  const suffix = /[!%]*$/.exec(expression)?.[0] ?? "";
  const end = expression.length - suffix.length;
  let start = end;
  if (expression[end - 1] === ")") {
    let depth = 0;
    for (let i = end - 1; i >= 0; i--) {
      if (expression[i] === ")") depth++;
      if (expression[i] === "(" && --depth === 0) {
        start = i;
        break;
      }
    }
    while (start > 0 && /[a-z]/.test(expression[start - 1])) start--;
  } else {
    const token = /(?:\d+(?:,\d*)?|,\d+)(?:[eE][+-]?\d+)?$|[πe]$/.exec(
      expression.slice(0, end),
    );
    if (token) start = token.index;
  }
  if (start === end) return expression;
  if (
    start > 0 &&
    /[-−]/.test(expression[start - 1]) &&
    (start === 1 || /[+−×÷^(]/.test(expression[start - 2]))
  )
    start--;
  return expression.slice(0, start) + `(${expression.slice(start)})^2`;
}
export type ScientificState = {
  expression: string;
  equation: string;
  solved: boolean;
  error: string | null;
};
export const initialScientificState: ScientificState = {
  expression: "",
  equation: "",
  solved: false,
  error: null,
};
export function pressScientificKey(
  state: ScientificState,
  key: string,
  mode: AngleMode,
): ScientificState {
  if (key === "C") return { ...initialScientificState };
  if (key === "=") {
    if (!state.expression || state.solved) return state;
    try {
      return {
        expression: formatResult(calculateScientific(state.expression, mode)),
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
  if (key === "⌫") {
    const functionEnd =
      /(?:asin|acos|atan|sqrt|pow10|sin|cos|tan|abs|exp|inv|ln|log)\($/.exec(
        expression,
      );
    expression = functionEnd
      ? expression.slice(0, functionEnd.index)
      : expression.slice(0, -1);
  } else if (/^\d$/.test(key) || key === ",") {
    if (state.solved || state.error) expression = "";
    if (key === ",") {
      const last =
        /(?:\d+(?:,\d*)?)(?:[eE][+-]?\d+)?$/.exec(expression)?.[0] ?? "";
      if (/[,eE]/.test(last)) return state;
      if (/[)!%πe]$/.test(expression)) expression += "×";
      expression += /\d$/.test(expression) ? "," : "0,";
    } else {
      if (/[)!%πe]$/.test(expression)) expression += "×";
      if (/(^|[+−×÷^(])0$/.test(expression))
        expression = expression.slice(0, -1);
      expression += key;
    }
  } else if (functions.has(key)) {
    if (state.solved && expression) expression = `${key}(${expression})`;
    else {
      if (/[\d)!%πe]$/.test(expression)) expression += "×";
      expression += `${key}(`;
    }
  } else if (key === "π" || key === "e" || key === "(") {
    if (state.solved || state.error) expression = "";
    if (/[\d)!%πe]$/.test(expression)) expression += "×";
    expression += key;
  } else if (key === ")") {
    const opens = (expression.match(/\(/g) ?? []).length,
      closes = (expression.match(/\)/g) ?? []).length;
    if (opens <= closes || !/[\d)!%πe]$/.test(expression)) return state;
    expression += ")";
  } else if (key === "x²" || key === "!" || key === "%") {
    if (!/[\d)!%πe]$/.test(expression)) return state;
    expression =
      key === "x²" ? squareLastOperand(expression) : expression + key;
  } else if (key === "±") {
    if (!expression) expression = "−";
    else if (expression.startsWith("−(") && expression.endsWith(")"))
      expression = expression.slice(2, -1);
    else expression = `−(${expression})`;
  } else if (["+", "−", "×", "÷", "^"].includes(key)) {
    if (!expression || expression.endsWith("(")) {
      if (key !== "−") return state;
      expression += key;
    } else if (/[+−×÷^]$/.test(expression)) {
      if (key === "−" && /[×÷^]$/.test(expression)) expression += key;
      else expression = expression.replace(/[+−×÷^]+$/, key);
    } else expression += key;
  } else return state;
  if (expression.length > 200)
    return { ...state, error: "Limite de caracteres atingido." };
  return { expression, equation: "", solved: false, error: null };
}
