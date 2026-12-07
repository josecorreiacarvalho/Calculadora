import { useHistoryRecording } from "../../lib/useHistoryRecording";
import { Programmer } from "../../components/Programmer";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { formatResult } from "../../lib/calculation";
import {
  calculateScientific,
  initialScientificState,
  pressScientificKey,
  type AngleMode,
} from "../../lib/scientific";
import { LinearGradient } from "expo-linear-gradient";
import { feedbackTecla } from "../../lib/feedback";

function ScientificCalculator({
  mode,
  inverse,
  toolbar,
}: {
  mode: AngleMode;
  inverse: boolean;
  toolbar: ReactNode;
}) {
  const [state, setState] = useState(initialScientificState);
  const { historyError, record, clearHistoryError } = useHistoryRecording();
  function press(key: string) {
    clearHistoryError();
    const next = pressScientificKey(state, key, mode);
    setState(next);
    if (key === "=" && next.solved && !state.solved && !next.error)
      record({
        kind: "scientific",
        expression: next.equation,
        result: next.expression,
        detail: mode,
      });
  }
  const rows = [
    inverse
      ? ["asin", "acos", "atan", "exp", "pow10"]
      : ["sin", "cos", "tan", "ln", "log"],
    ["(", ")", "π", "e", "abs"],
    ["C", "⌫", "%", "÷", "^"],
    ["7", "8", "9", "×", "x²"],
    ["4", "5", "6", "−", "sqrt"],
    ["1", "2", "3", "+", "!"],
    ["±", "0", ",", "=", "inv"],
  ];
  const labels: Record<string, string> = {
    asin: "sin⁻¹",
    acos: "cos⁻¹",
    atan: "tan⁻¹",
    exp: "eˣ",
    pow10: "10ˣ",
    sqrt: "√",
    inv: "1/x",
    "!": "n!",
    "^": "xʸ",
  };
  const accessible: Record<string, string> = {
    asin: "Arco seno",
    acos: "Arco cosseno",
    atan: "Arco tangente",
    exp: "Exponencial de base e",
    pow10: "Dez elevado a",
    sqrt: "Raiz quadrada",
    inv: "Inverso",
    "!": "Fatorial",
    "^": "Potência",
    "⌫": "Apagar",
    "±": "Inverter sinal",
    C: "Limpar tudo",
    "=": "Calcular",
  };
  let preview = "";
  if (state.expression && !state.solved && !state.error) {
    try {
      preview = formatResult(calculateScientific(state.expression, mode));
    } catch {}
  }
  return (
    <SafeAreaView style={styles.screen} edges={[]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View>
          <Text style={styles.eyebrow}>CALCULADORA</Text>
          <Text style={styles.title}>Científica</Text>
        </View>
        <View style={styles.display} accessibilityLiveRegion="polite">
          <Text style={styles.modeLabel}>CIENTÍFICA · {mode}</Text>
          <Text style={styles.equation} numberOfLines={2}>
            {state.solved ? `${state.equation} =` : " "}
          </Text>
          <Text
            style={styles.value}
            numberOfLines={3}
            adjustsFontSizeToFit
            minimumFontScale={0.45}
            selectable
          >
            {state.expression || "0"}
          </Text>
          <Text
            style={[styles.preview, state.error && styles.error]}
            numberOfLines={3}
          >
            {state.error ??
              (preview && preview !== state.expression ? `= ${preview}` : " ")}
          </Text>
        </View>
        {historyError && <Text style={styles.error}>{historyError}</Text>}
        {toolbar}
        <View style={styles.keyboard}>
          {rows.map((row, i) => (
            <View key={i} style={styles.row}>
              {row.map((key) => {
                const operator = [
                  "÷",
                  "×",
                  "−",
                  "+",
                  "^",
                  "x²",
                  "sqrt",
                  "!",
                  "inv",
                ].includes(key);
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={accessible[key] ?? key}
                    onPress={() => {
                      void feedbackTecla();
                      press(key);
                    }}
                    style={({ pressed }) => [
                      styles.key,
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
                        size={24}
                        color="#E2E8F0"
                      />
                    ) : (
                      <Text
                        style={[
                          styles.keyText,
                          key.length > 1 && styles.functionText,
                          operator && styles.operatorText,
                          key === "C" && styles.clear,
                          key === "=" && styles.equalText,
                        ]}
                      >
                        {labels[key] ?? key}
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
export default function ScientificScreen() {
  const [programmer, setProgrammer] = useState(false);
  const [mode, setMode] = useState<AngleMode>("DEG");
  const [inverse, setInverse] = useState(false);
  const toolbar = (
    <View style={styles.modes}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Calculadora científica"
        accessibilityState={{ selected: !programmer }}
        onPress={() => setProgrammer(false)}
        style={[styles.modeButton, !programmer && styles.modeActive]}
      >
        <Text style={styles.modeText}>CIENT</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Calculadora programador"
        accessibilityState={{ selected: programmer }}
        onPress={() => setProgrammer(true)}
        style={[styles.modeButton, programmer && styles.modeActive]}
      >
        <Text style={styles.modeText}>PROG</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ângulos em graus"
        disabled={programmer}
        accessibilityState={{ selected: mode === "DEG", disabled: programmer }}
        onPress={() => setMode("DEG")}
        style={[
          styles.modeButton,
          !programmer && mode === "DEG" && styles.modeActive,
          programmer && { opacity: 0.4 },
        ]}
      >
        <Text style={styles.modeText}>DEG</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ângulos em radianos"
        disabled={programmer}
        accessibilityState={{ selected: mode === "RAD", disabled: programmer }}
        onPress={() => setMode("RAD")}
        style={[
          styles.modeButton,
          !programmer && mode === "RAD" && styles.modeActive,
          programmer && { opacity: 0.4 },
        ]}
      >
        <Text style={styles.modeText}>RAD</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Alternar funções inversas"
        disabled={programmer}
        accessibilityState={{ selected: inverse, disabled: programmer }}
        onPress={() => setInverse((value) => !value)}
        style={[
          styles.modeButton,
          !programmer && inverse && styles.modeActive,
          programmer && { opacity: 0.4 },
        ]}
      >
        <Text style={styles.modeText}>INV</Text>
      </Pressable>
    </View>
  );
  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <View style={{ flex: 1, display: programmer ? "none" : "flex" }}>
        <ScientificCalculator mode={mode} inverse={inverse} toolbar={toolbar} />
      </View>
      <View style={{ flex: 1, display: programmer ? "flex" : "none" }}>
        <Programmer toolbar={toolbar} />
      </View>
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
    paddingVertical: 16,
    gap: 14,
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
    fontSize: 23,
    marginTop: 4,
  },
  modes: {
    flexDirection: "row",
    gap: 6,
  },
  modeButton: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: 3,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#354E66",
    borderWidth: 1,
    borderTopColor: "#B4CCDF",
    borderLeftColor: "#7895AE",
    borderRightColor: "#29435B",
    borderBottomColor: "#102438",
    borderBottomWidth: 4,
    overflow: "hidden",
    elevation: 0,
  },
  modeActive: {
    backgroundColor: "#267CB7",
    borderColor: "#72B7E3",
    borderTopColor: "#A4D8FF",
    borderBottomColor: "#124D80",
  },
  modeText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
  },
  display: {
    backgroundColor: "rgba(15, 35, 58, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 14,
    minHeight: 145,
    elevation: 0,
    shadowOpacity: 0,
  },
  modeLabel: {
    color: "#CBD5E1",
    fontFamily: "Poppins_500Medium",
    fontSize: 10,
    letterSpacing: 1.5,
  },
  equation: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    textAlign: "right",
    marginTop: 6,
  },
  value: {
    color: "#F1F5F9",
    fontFamily: "Poppins_400Regular",
    fontSize: 34,
    textAlign: "right",
    marginTop: 4,
  },
  preview: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    minHeight: 23,
    textAlign: "right",
  },
  error: {
    color: "#FDA4AF",
    fontSize: 12,
  },
  keyboard: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    gap: 7,
  },
  key: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    minHeight: 51,
    borderRadius: 15,
    borderWidth: 1,
    borderTopColor: "#B4CCDF",
    borderLeftColor: "#7895AE",
    borderRightColor: "#29435B",
    borderBottomColor: "#102438",
    borderBottomWidth: 4,
    backgroundColor: "#23384D",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    elevation: 0,
  },
  keySurface: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 14,
  },
  keyText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 22,
  },
  functionText: {
    fontSize: 15,
  },
  operator: {
    backgroundColor: "rgba(77,111,139,0.80)",
  },
  operatorText: {
    color: "#BAE6FD",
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
    fontSize: 27,
  },
  clear: {
    color: "#FDA4AF",
  },
  pressed: {
    opacity: 0.9,
    transform: [{ translateY: 2 }],
  },
  hint: {
    fontFamily: "Poppins_400Regular",
    color: "#E2E8F0",
    fontSize: 12,
    lineHeight: 19,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(35,48,63,0.60)",
  },
});
