import { useHistoryRecording } from "../../lib/useHistoryRecording";
import { useReducer } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  calculate,
  formatResult,
  initialCalculatorState,
  pressCalculatorKey,
} from "../../lib/calculation";
const rows = [
  ["C", "⌫", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["±", "0", ",", "="],
];
const labels: Record<string, string> = {
  C: "Limpar tudo",
  "⌫": "Apagar último caractere",
  "%": "Porcentagem",
  "÷": "Dividir",
  "×": "Multiplicar",
  "−": "Subtrair",
  "+": "Somar",
  "±": "Inverter sinal",
  ",": "Vírgula decimal",
  "=": "Calcular resultado",
};
export default function CalculatorScreen() {
  const [state, dispatch] = useReducer(
    pressCalculatorKey,
    initialCalculatorState,
  );
  const { historyError, record, clearHistoryError } = useHistoryRecording();
  function press(key: string) {
    clearHistoryError();
    const next = pressCalculatorKey(state, key);
    dispatch(key);
    if (key === "=" && next.solved && !state.solved && !next.error)
      record({
        kind: "basic",
        expression: next.equation,
        result: next.expression,
      });
  }
  const { height } = useWindowDimensions();
  const keyHeight = height < 650 ? 50 : height < 780 ? 58 : 66;
  let preview = "";
  if (!state.solved && !state.error && state.expression) {
    try {
      preview = formatResult(calculate(state.expression));
    } catch {
      /* Incomplete expressions wait for the next key. */
    }
  }
  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>CALCULADORA</Text>
          <Text style={styles.title}>Básica</Text>
          <Text style={styles.subtitle}>Suas contas, mais simples.</Text>
          <View style={styles.displayGroup}>
            <View style={styles.display} accessibilityLiveRegion="polite">
              <Text style={styles.equation} numberOfLines={2}>
                {state.solved ? `${state.equation} =` : " "}
              </Text>
              <Text
                style={styles.value}
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.4}
                selectable
              >
                {state.expression || "0"}
              </Text>
              <Text
                style={[styles.preview, state.error && styles.error]}
                numberOfLines={2}
              >
                {state.error ??
                  (preview && preview !== state.expression
                    ? `= ${preview}`
                    : " ")}
              </Text>
            </View>
          </View>
        </View>
        {historyError && <Text style={styles.error}>{historyError}</Text>}
        <View style={styles.keyboard}>
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.map((key) => {
                const operator = ["÷", "×", "−", "+"].includes(key);
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={labels[key] ?? key}
                    android_ripple={{ color: "rgba(50,100,140,0.15)" }}
                    onPress={() => press(key)}
                    style={({ pressed }) => [
                      styles.key,
                      { minHeight: keyHeight },
                      operator && styles.operator,
                      key === "=" && styles.equals,
                      pressed && styles.pressed,
                    ]}
                  >
                    {key === "⌫" ? (
                      <Ionicons
                        name="backspace-outline"
                        size={27}
                        color="#E2E8F0"
                      />
                    ) : (
                      <Text
                        style={[
                          styles.keyText,
                          operator && styles.operatorText,
                          key === "C" && styles.clearText,
                          key === "=" && styles.equalText,
                        ]}
                      >
                        {key}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 550,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    justifyContent: "space-between",
    gap: 18,
  },
  header: { gap: 4 },
  eyebrow: {
    color: "#CBD5E1",
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    letterSpacing: 2,
  },
  title: {
    color: "#34485C",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 24,
    marginTop: 12,
  },
  subtitle: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  displayGroup: {
    marginTop: 22,
  },
  display: {
    backgroundColor: "rgba(35, 48, 63, 0.60)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 16,
    minHeight: 160,
  },
  mode: {
    color: "#3D739B",
    fontFamily: "Poppins_500Medium",
    fontSize: 10,
    letterSpacing: 2,
  },
  equation: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    textAlign: "right",
    marginTop: 8,
  },
  value: {
    color: "#F1F5F9",
    fontFamily: "Poppins_400Regular",
    fontSize: 43,
    textAlign: "right",
    marginTop: 6,
  },
  preview: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    minHeight: 24,
    textAlign: "right",
  },
  error: {
    color: "#A13E46",
    fontSize: 12,
  },
  keyboard: {
    gap: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  key: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    backgroundColor: "rgba(55, 72, 90, 0.70)",
    overflow: "hidden",
    elevation: 0,
    shadowColor: "#243B52",
    shadowOpacity: 0,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  keyText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 27,
  },
  operator: {
    backgroundColor: "rgba(77, 111, 139, 0.80)",
  },
  operatorText: {
    color: "#BAE6FD",
    fontSize: 30,
  },
  equals: {
    backgroundColor: "#267CB7",
    borderColor: "#72B7E3",
  },
  equalText: {
    color: "#FFFFFF",
    fontSize: 32,
  },
  clearText: {
    color: "#FDA4AF",
    fontSize: 24,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
});
