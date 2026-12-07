import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  getHistory,
  removeHistory,
  subscribeHistory,
  type HistoryEntry,
} from "../../lib/history";
const names = {
  basic: "Básica",
  scientific: "Científica",
  programmer: "Programador",
};
export default function HistoryScreen() {
  const [items, setItems] = useState<HistoryEntry[]>([]),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false);
  const [target, setTarget] = useState<string[] | null>(null),
    [error, setError] = useState<string | null>(null);
  const lock = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let active = true,
        request = 0;
      async function refresh() {
        const ticket = ++request;
        try {
          const rows = await getHistory();
          if (active && ticket === request) {
            setItems(rows);
            setError(null);
          }
        } catch (e) {
          if (active && ticket === request)
            setError(
              e instanceof Error
                ? e.message
                : "Não foi possível abrir o Histórico.",
            );
        } finally {
          if (active && ticket === request) setLoading(false);
        }
      }
      const unsubscribe = subscribeHistory(() => {
        void refresh();
      });
      void refresh();
      return () => {
        active = false;
        unsubscribe();
      };
    }, []),
  );
  async function confirmRemove() {
    if (!target || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await removeHistory(target);
      setTarget(null);
    } catch {
      setTarget(null);
      setError("Não foi possível excluir. Os registros foram preservados.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>CALCULADORA</Text>
        <View style={styles.heading}>
          <Text style={styles.title}>Histórico</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpar histórico"
            disabled={!items.length || busy}
            style={[styles.clear, (!items.length || busy) && { opacity: 0.4 }]}
            onPress={() => setTarget(items.map((item) => item.id))}
          >
            <Ionicons name="trash-outline" size={19} color="#FDA4AF" />
            <Text style={styles.clearText}>Limpar tudo</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitle}>
          {items.length
            ? `${items.length} ${items.length === 1 ? "conta salva" : "contas salvas"} · até 500 registros`
            : "Suas contas ficam guardadas aqui."}
        </Text>
      </View>
      {loading ? (
        <ActivityIndicator color="#BAE6FD" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          windowSize={5}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="time-outline" size={40} color="#BAE6FD" />
              <Text style={styles.cardTitle}>Nenhuma conta por enquanto</Text>
              <Text style={styles.body}>
                Calcule com = na Básica, Científica ou Programador. As próximas
                contas aparecerão aqui.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.kind}>
                    {names[item.kind]}
                    {item.detail ? ` · ${item.detail}` : ""}
                  </Text>
                  <Text style={styles.date}>
                    {new Date(item.createdAt).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
                <Pressable
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityLabel="Excluir esta conta"
                  style={styles.remove}
                  onPress={() => setTarget([item.id])}
                >
                  <Ionicons name="trash-outline" size={21} color="#CBD5E1" />
                </Pressable>
              </View>
              <Text style={styles.expression} selectable>
                {item.expression}
              </Text>
              <Text style={styles.result} selectable>
                = {item.result}
              </Text>
            </View>
          )}
        />
      )}
      <Modal
        visible={target !== null || error !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) {
            setTarget(null);
            setError(null);
          }
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.cardTitle}>
              {error
                ? "Histórico"
                : target?.length === 1
                  ? "Excluir esta conta?"
                  : "Limpar histórico?"}
            </Text>
            <Text style={styles.body}>
              {error ??
                `Excluir ${target?.length ?? 0} ${target?.length === 1 ? "registro salvo" : "registros salvos"}? Isso não apaga a conta aberta na calculadora.`}
            </Text>
            {!error && (
              <Pressable
                style={styles.confirm}
                disabled={busy}
                onPress={() => void confirmRemove()}
              >
                <Text style={styles.buttonText}>
                  {busy ? "Aguarde..." : "Excluir registros"}
                </Text>
              </Pressable>
            )}
            <Pressable
              style={styles.cancel}
              disabled={busy}
              onPress={() => {
                setTarget(null);
                setError(null);
              }}
            >
              <Text style={styles.buttonText}>{error ? "OK" : "Cancelar"}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 18,
    gap: 6,
  },
  eyebrow: {
    color: "#CBD5E1",
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    letterSpacing: 2,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    color: "#BAE6FD",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 24,
  },
  subtitle: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
  },
  clear: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#354E66",
    borderWidth: 1,
    borderTopColor: "#B4CCDF",
    borderLeftColor: "#7895AE",
    borderRightColor: "#29435B",
    borderBottomColor: "#102438",
    borderBottomWidth: 4,
  },
  clearText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
  },
  list: {
    paddingHorizontal: 12,
    paddingBottom: 0,
    gap: 10,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  card: {
    padding: 16,
    gap: 0,
    borderRadius: 20,
    backgroundColor: "rgba(15, 35, 58, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
    minHeight: 145,
    elevation: 0,
    shadowOpacity: 0,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  kind: {
    color: "#BAE6FD",
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
  },
  date: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    marginTop: 0,
  },
  remove: {
    padding: 6,
  },
  expression: {
    color: "#E2E8F0",
    fontFamily: "Poppins_400Regular",
    fontSize: 16,
  },
  result: {
    color: "#F1F5F9",
    fontFamily: "Poppins_400Regular",
    fontSize: 27,
  },
  empty: {
    padding: 24,
    gap: 12,
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "rgba(15, 35, 58, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
  },
  cardTitle: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 17,
  },
  body: {
    color: "#E2E8F0",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(20,28,38,0.65)",
    padding: 24,
    justifyContent: "center",
  },
  dialog: {
    backgroundColor: "rgba(15, 35, 58, 0.95)",
    borderRadius: 22,
    padding: 22,
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
  },
  confirm: {
    padding: 13,
    backgroundColor: "#89545D",
    borderRadius: 12,
    alignItems: "center",
  },
  cancel: {
    padding: 13,
    backgroundColor: "#4D6F8B",
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
  },
});
