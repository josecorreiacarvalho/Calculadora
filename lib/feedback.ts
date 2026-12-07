import { Vibration } from "react-native";
import { createAudioPlayer } from "expo-audio";
import { carregarPreferencias } from "./preferences";

const player = createAudioPlayer(require("../assets/sounds/click.wav"));

player.volume = 1.0;

export async function feedbackTecla(): Promise<void> {
  try {
    const preferencias = await carregarPreferencias();

    if (preferencias.vibracao) {
      Vibration.vibrate(100);
    }

    if (preferencias.som) {
      await player.seekTo(0);
      player.play();
    }
  } catch (erro) {
    console.error("Erro no feedback das teclas:", erro);
  }
}
