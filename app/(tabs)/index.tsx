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
import { LinearGradient } from "expo-linear-gradient";
import { feedbackTecla } from "../../lib/feedback";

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
                    onPress={() => {
                      void feedbackTecla();
                      press(key);
                    }}
                    style={({ pressed }) => [
                      styles.key,
                      { minHeight: keyHeight },
                      operator && styles.operator,
                      key === "=" && styles.equals,
                      pressed && styles.pressed,
                    ]}
                  >
                    <LinearGradient
                      pointerEvents="none"
                      colors={
                        key === "="
                          ? ["#65C5FF", "#268BD9", "#07529B"]
                          : operator
                            ? ["#789CB9", "#426B90", "#294761"]
                            : ["#657D94", "#354E66", "#23384D"]
                      }
                      locations={[0, 0.45, 1]}
                      style={styles.keySurface}
                    />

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
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 18,
    justifyContent: "space-between",
    gap: 18,
  },
  header: {
    gap: 4,
  },
  eyebrow: {
    color: "#CBD5E1",
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    letterSpacing: 2,
  },
  title: {
    color: "#BAE6FD",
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
    backgroundColor: "rgba(15, 35, 58, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    minHeight: 160,
    elevation: 0,
    shadowOpacity: 0,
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
    borderTopColor: "#B4CCDF",
    borderLeftColor: "#7895AE",
    borderRightColor: "#29435B",
    borderBottomColor: "#102438",
    borderBottomWidth: 4,
    backgroundColor: "#23384D",
    overflow: "hidden",
    elevation: 0,
  },
  keySurface: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 17,
  },
  keyText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 27,
  },
  operator: {
    backgroundColor: "rgba(65, 105, 145, 0.85)",
  },
  operatorText: {
    color: "#BAE6FD",
    fontSize: 30,
  },
  equals: {
    backgroundColor: "#267CB7",
    borderColor: "#72B7E3",
    borderTopColor: "#A4D8FF",
    borderBottomColor: "#124D80",
    borderBottomWidth: 4,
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
    opacity: 0.9,
    elevation: 1,
    transform: [{ translateY: 2 }],
  },
});
