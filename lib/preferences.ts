import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAVE = "@calculadora:preferencias";

export type Preferencias = {
  vibracao: boolean;
  som: boolean;
};

export const preferenciasPadrao: Preferencias = {
  vibracao: true,
  som: false,
};

export async function carregarPreferencias(): Promise<Preferencias> {
  const dados = await AsyncStorage.getItem(CHAVE);

  if (!dados) {
    return { ...preferenciasPadrao };
  }

  return {
    ...preferenciasPadrao,
    ...JSON.parse(dados),
  };
}

export async function salvarPreferencias(
  preferencias: Preferencias
): Promise<void> {
  await AsyncStorage.setItem(
    CHAVE,
    JSON.stringify(preferencias)
  );
}