import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Modal,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import Constants from "expo-constants";
import {
  carregarPreferencias,
  salvarPreferencias,
  preferenciasPadrao,
  type Preferencias,
} from "../../lib/preferences";

const guides = [
  {
    id: "basic",
    title: "Calculadora básica",
    icon: "calculator-outline" as const,
    paragraphs: [
      "Use +, −, × e ÷ para as operações do dia a dia. A multiplicação e a divisão têm prioridade: 2 + 3 × 4 = 14.",
      "C limpa a conta. A seta apaga o último caractere. ± troca o sinal do último número. A vírgula permite digitar casas decimais.",
      "Porcentagem: 200 + 10% = 220; 200 − 10% = 180; 200 × 10% = 20.",
      "O visor mostra uma prévia quando a conta está completa. Toque em = para confirmar o resultado.",
    ],
  },
  {
    id: "scientific",
    title: "Científica",
    icon: "flask-outline" as const,
    paragraphs: [
      "Na aba Científica, CIENT abre as funções científicas e PROG abre o modo Programador. Você pode alternar sem apagar as contas que estão abertas.",
      "DEG usa ângulos em graus; RAD usa radianos. Para testar: escolha DEG e toque em sin → 3 → 0 → ) → =. O resultado é 0,5.",
      "INV alterna sin, cos e tan para arco seno, arco cosseno e arco tangente. Também alterna ln e log para eˣ e 10ˣ.",
      "Comece pela função, digite o valor e feche o parêntese. Exemplos: log(1000) = 3 e ln(e) = 1. log usa base 10; ln usa base e.",
      "√ calcula raiz quadrada. x² eleva o último valor ao quadrado. xʸ insere uma potência: 2 → xʸ → 3 → = resulta em 8.",
      "n! calcula o fatorial de inteiros entre 0 e 170. Exemplo: 5! = 120. 1/x calcula o inverso e abs retorna o valor sem sinal. π e e são constantes.",
      "Use parênteses para agrupar operações. Raízes negativas e logaritmos de zero ou negativos não têm resultado real neste modo.",
      "Os resultados da Básica e da Científica são apresentados com até 12 algarismos significativos. Valores muito grandes ou pequenos podem usar notação como 1e−7.",
    ],
  },
  {
    id: "programmer",
    title: "Programador e números binários",
    icon: "code-slash-outline" as const,
    paragraphs: [
      "Abra a aba Científica e toque em PROG. As bases ficam no próprio teclado: BIN (binário), OCT (octal), DEC (decimal) e HEX (hexadecimal).",
      "Digite 10 em DEC e toque em BIN: aparece 1010. Em OCT, aparece 12; em HEX, A. São representações do mesmo valor.",
      "Em BIN, só 0 e 1 ficam disponíveis. Em HEX, as letras A–F representam os valores 10–15. O C dessa fileira é um dígito; AC é o botão de limpar.",
      "Para calcular, digite o primeiro valor, escolha o operador, digite o segundo e toque em =. Os dois valores são digitados na base ativa. Você pode mudar a base durante a conta.",
      "AND mantém os bits que são 1 nos dois valores. OR mantém os bits que são 1 em qualquer um. XOR mantém os bits diferentes. Exemplo em BIN: 1010 AND 1100 = 1000.",
      "NOT inverte todos os 64 bits. << e >> deslocam os bits para a esquerda ou direita, de 0 a 63 posições. No deslocamento à esquerda, os bits além de 64 posições são descartados.",
      "Este modo usa inteiros de 64 bits sem sinal, de 0 a 18446744073709551615. Não aceita frações nem negativos. A divisão descarta o resto: 7 ÷ 2 = 3.",
      "As operações do Programador são feitas em sequência. Se uma soma ou multiplicação ultrapassar o limite, ou uma subtração ficar negativa, aparece um aviso.",
      "DEG, RAD e INV ficam desabilitados em PROG porque pertencem apenas à Científica. Toque em CIENT para voltar.",
    ],
  },
  {
    id: "history",
    title: "Histórico",
    icon: "time-outline" as const,
    paragraphs: [
      "Guarda os últimos 500 cálculos da Básica, Científica e Programador, com data e resultado.",
      "As contas são registradas ao confirmar com =. No Programador, NOT também é registrado. As prévias do visor não entram no histórico.",
      "Toque na lixeira de uma conta para excluir apenas aquele registro. Limpar tudo remove o histórico após sua confirmação, sem apagar a conta aberta no visor.",
      "Segure o texto de uma conta ou resultado para selecionar e copiar.",
      "O histórico fica salvo neste aparelho. Desinstalar o aplicativo ou limpar seus dados apaga os registros.",
    ],
  },
];
export default function SettingsScreen() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [preferencias, setPreferencias] =
  useState<Preferencias>(preferenciasPadrao);

useEffect(() => {
  carregarPreferencias()
    .then(setPreferencias)
    .catch(console.error);
}, []);

async function alterarPreferencia(
  chave: keyof Preferencias,
  valor: boolean
) {
  const novas = {
    ...preferencias,
    [chave]: valor,
  };

  setPreferencias(novas);
  await salvarPreferencias(novas);
}

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={{ transform: [{ translateY: 8 }], marginBottom: 48 }}>
          <Text style={styles.eyebrow}>CALCULADORA</Text>
          <Text style={styles.title}>Ajustes</Text>
          <Text style={styles.subtitle}>Sua calculadora, do seu jeito</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setHelpOpen(true)}
          style={styles.card}
        >
          <View style={styles.heading}>
            <Ionicons name="help-circle-outline" size={26} color="#BAE6FD" />
            <Text style={styles.cardTitle}>Como usar</Text>
            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
          </View>
          <Text style={styles.body}>
            Básica, Científica, Programador e Histórico.
          </Text>
        </Pressable>

        <View style={styles.card}>
  <Text style={styles.cardTitle}>Preferências</Text>

  <View style={styles.preferenceRow}>
    <Ionicons
      name="phone-portrait-outline"
      size={24}
      color="#BAE6FD"
    />

    <View style={styles.preferenceText}>
      <Text style={styles.preferenceTitle}>
        Vibração nas teclas
      </Text>
      <Text style={styles.preferenceSubtitle}>
        Resposta tátil ao digitar
      </Text>
    </View>

    <Switch
      value={preferencias.vibracao}
      onValueChange={(valor) =>
        alterarPreferencia("vibracao", valor)
      }
      trackColor={{
        false: "#526477",
        true: "#268BD9",
      }}
      thumbColor="#F1F5F9"
    />
  </View>

  <View style={styles.preferenceDivider} />

  <View style={styles.preferenceRow}>
    <Ionicons
      name="volume-medium-outline"
      size={24}
      color="#BAE6FD"
    />

    <View style={styles.preferenceText}>
      <Text style={styles.preferenceTitle}>
        Som das teclas
      </Text>
      <Text style={styles.preferenceSubtitle}>
        Som ao pressionar os botões
      </Text>
    </View>

    <Switch
      value={preferencias.som}
      onValueChange={(valor) =>
        alterarPreferencia("som", valor)
      }
      trackColor={{
        false: "#526477",
        true: "#268BD9",
      }}
      thumbColor="#F1F5F9"
    />
  </View>
</View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sobre o aplicativo</Text>
          <Text style={styles.body}>
            Calculadora · versão {Constants.expoConfig?.version ?? "1.0.0"}
          </Text>
          <Text style={styles.body}>
            Contas do dia a dia, funções científicas e conversões de bases, sem
            anúncios.
          </Text>
        </View>

        <View style={styles.profile}>
          <View style={styles.profileText}>
            <Text style={styles.role}>Desenvolvido por</Text>
            <Text style={styles.name}>José C Carvalho</Text>
            <Image
              source={require("../../assets/images/rubrica-dark.png")}
              style={styles.signature}
              resizeMode="contain"
            />
          </View>
          <Image
            source={require("../../assets/images/foto-jose.png")}
            style={styles.photo}
            resizeMode="cover"
          />
        </View>
      </ScrollView>

      <Modal
        visible={helpOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setHelpOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalSafe}>
            <View style={styles.modalPanel}>
              <View style={styles.modalHeader}>
                <Text style={styles.cardTitle}>Como usar</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Fechar instruções"
                  onPress={() => setHelpOpen(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={25} color="#F1F5F9" />
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.helpContent}
              >
                {guides.map((guide) => {
                  const open = expanded === guide.id;

                  return (
                    <View key={guide.id} style={styles.card}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ expanded: open }}
                        onPress={() => setExpanded(open ? null : guide.id)}
                        style={styles.heading}
                      >
                        <Ionicons name={guide.icon} size={24} color="#BAE6FD" />
                        <Text style={styles.cardTitle}>{guide.title}</Text>
                        <Ionicons
                          name={open ? "chevron-up" : "chevron-down"}
                          size={20}
                          color="#CBD5E1"
                        />
                      </Pressable>

                      {open && (
                        <View style={styles.guide}>
                          {guide.paragraphs.map((paragraph, index) => (
                            <Text key={index} style={styles.body}>
                              {paragraph}
                            </Text>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          </SafeAreaView>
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
  content: {
    paddingHorizontal: 12,
    paddingTop: 40,
    paddingBottom: 28,
    gap: 16,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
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
    marginTop: 4,
  },
  subtitle: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    marginTop: 5,
  },
  card: {
    padding: 16,
    gap: 12,
    paddingVertical: 28,
    borderRadius: 20,
    backgroundColor: "rgba(15, 35, 58, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
    elevation: 0,
    shadowOpacity: 0,
  },
  preferenceRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

preferenceText: {
  flex: 1,
},

preferenceTitle: {
  color: "#F1F5F9",
  fontFamily: "Poppins_500Medium",
  fontSize: 13,
},

preferenceSubtitle: {
  color: "#CBD5E1",
  fontFamily: "Poppins_400Regular",
  fontSize: 10,
  marginTop: 2,
},

preferenceDivider: {
  height: 1,
  backgroundColor: "rgba(185, 215, 240, 0.20)",
},
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 40,
  },
  cardTitle: {
    flexShrink: 1,
    flexGrow: 1,
    color: "#F1F5F9",
    fontFamily: "Poppins_500Medium",
    fontSize: 15,
  },
  body: {
    color: "#E2E8F0",
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    lineHeight: 21,
  },
  guide: {
    gap: 14,
    paddingTop: 4,
  },
  profile: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: "rgba(15, 35, 58, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    elevation: 0,
    shadowOpacity: 0,
  },
  profileText: {
    flex: 1,
    minWidth: 0,
  },
  role: {
    color: "#CBD5E1",
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
  },
  name: {
    color: "#F1F5F9",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    marginTop: 8,
  },
  signature: {
    width: "100%",
    maxWidth: 120,
    height: 60,
    marginTop: 8,
  },
  photo: {
    width: "33%",
    maxWidth: 110,
    aspectRatio: 0.76,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
  },
  modalSafe: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 18,
    flexShrink: 1,
  },
  modalPanel: {
    maxHeight: "100%",
    flexShrink: 1,
    backgroundColor: "#142B43",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(185, 215, 240, 0.65)",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 18,
    paddingRight: 8,
    paddingVertical: 8,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  helpContent: {
    padding: 14,
    gap: 12,
  },
});
