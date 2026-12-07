import { useHistoryRecording } from "../lib/useHistoryRecording";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  changeBase,
  convertUnsigned,
  initialProgrammerState,
  parseUnsigned,
  pressProgrammerKey,
  type NumberBase,
} from "../lib/programmer";
const bases: { name: string; value: NumberBase }[] = [
  { name: "BIN", value: 2 },
  { name: "OCT", value: 8 },
  { name: "DEC", value: 10 },
  { name: "HEX", value: 16 },
];
const rows = [
  ["A", "B", "C", "D", "E", "F"],
  ["AND", "OR", "XOR", "NOT", "<<", ">>"],
  ["AC", "⌫", "÷", "×"],
  ["7", "8", "9", "−"],
  ["4", "5", "6", "+"],
  ["1", "2", "3", "="],
  ["0", "00"],
];
export function Programmer({ toolbar }: { toolbar: ReactNode }) {
  const [state, setState] = useState(initialProgrammerState);
  const { historyError, record, clearHistoryError } = useHistoryRecording();
  function press(key: string) {
    clearHistoryError();
    const next = pressProgrammerKey(state, key);
    setState(next);
    if (
      !next.error &&
      ((key === "=" && state.pending && !next.pending) || key === "NOT")
    ) {
      record({
        kind: "programmer",
        expression: next.equation
          .replace(/\s*=\s*·\s*base\s+\d+$/, "")
          .replace(/\s*·\s*base\s+\d+$/, ""),
        result: next.digits,
        detail: `${bases.find((base) => base.value === next.base)?.name} · 64 bits`,
      });
    }
  }
  const value = parseUnsigned(state.digits, state.base);
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <View>
        <Text style={styles.eyebrow}>CALCULADORA</Text>
        <Text style={styles.title}>Programador</Text>
        <Text style={styles.subtitle}>Inteiros sem sinal · 64 bits</Text>
      </View>
      <View style={styles.display} accessibilityLiveRegion="polite">
        <Text style={styles.mode}>
          {bases.find((base) => base.value === state.base)?.name} · BASE{" "}
          {state.base}
        </Text>
        <Text style={styles.equation} numberOfLines={2}>
          {state.pending
            ? `${convertUnsigned(state.pending.left, state.base)} ${state.pending.operation}`
            : state.equation || " "}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
        >
          <Text style={styles.value} selectable>
            {state.digits}
          </Text>
        </ScrollView>
        {state.error && <Text style={styles.error}>{state.error}</Text>}
      </View>
      {historyError && <Text style={styles.error}>{historyError}</Text>}
      {toolbar}
      <View style={styles.keyboard}>
        <View style={styles.row}>
          {bases.map((base) => (
            <Pressable
              key={base.value}
              onPress={() =>
                setState((current) => changeBase(current, base.value))
              }
              style={[
                styles.key,
                styles.operator,
                state.base === base.value && styles.active,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${base.name}: ${convertUnsigned(value, base.value)}. Toque para usar esta base.`}
              accessibilityState={{ selected: state.base === base.value }}
            >
              <Text style={styles.smallTextLabel}>{base.name}</Text>
            </Pressable>
          ))}
        </View>
        {rows.map((row, index) => (
          <View key={index} style={styles.row}>
            {row.map((key) => {
              const hexDigit = index === 0;
              const digit = hexDigit || /^\d+$/.test(key);
              const allowed =
                !digit ||
                [...key].every(
                  (char) => "0123456789ABCDEF".indexOf(char) < state.base,
                );
              const token = key === "AC" ? "CLEAR" : key;
              return (
                <Pressable
                  key={key}
                  disabled={!allowed}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !allowed }}
                  accessibilityLabel={
                    token === "CLEAR"
                      ? "Limpar tudo"
                      : key === "⌫"
                        ? "Apagar último dígito"
                        : key
                  }
                  onPress={() => press(token)}
                  style={({ pressed }) => [
                    styles.key,
                    !digit && styles.operator,
                    key === "=" && styles.equals,
                    !allowed && styles.disabled,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  {key === "⌫" ? (
                    <Ionicons
                      name="backspace-outline"
                      size={24}
                      color="#E2E8F0"
                    />
                  ) : (
                    <Text
                      style={[
                        styles.keyText,
                        index < 2 && styles.smallText,
                        token === "CLEAR" && { color: "#FDA4AF" },
                      ]}
                    >
                      {token === "CLEAR" ? "AC" : key}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    width: "100%",
    maxWidth: 550,
    alignSelf: "center",
    gap: 10,
  },
  eyebrow: {
    color: "#CBD5E1",
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    letterSpacing: 2,
  },
  title: {
    color: "#34485C",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 21,
  },
  subtitle: {
    color: "#34485C",
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
  },
  display: {
    backgroundColor: "rgba(35,48,63,0.60)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mode: {
    color: "#CBD5E1",
    fontFamily: "Poppins_500Medium",
    fontSize: 10,
    letterSpacing: 1.5,
  },
  equation: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    textAlign: "right",
    marginTop: 8,
  },
  value: {
    color: "#F1F5F9",
    fontFamily: "Poppins_400Regular",
    fontSize: 29,
    paddingVertical: 4,
  },
  error: {
    color: "#FDA4AF",
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
  },
  active: {
    backgroundColor: "rgba(77,111,139,0.95)",
    borderColor: "#BAE6FD",
  },
  smallTextLabel: {
    color: "#BAE6FD",
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
  },
  keyboard: {
    gap: 5,
  },
  row: {
    flexDirection: "row",
    gap: 7,
  },
  key: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    borderRadius: 14,
    backgroundColor: "rgba(55,72,90,0.70)",
  },
  operator: {
    backgroundColor: "rgba(77,111,139,0.80)",
  },
  equals: {
    backgroundColor: "#267CB7",
  },
  disabled: {
    opacity: 0.28,
  },
  keyText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 23,
  },
  smallText: {
    fontSize: 12,
  },
  help: {
    color: "#E2E8F0",
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    lineHeight: 19,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(35,48,63,0.60)",
  },
});
