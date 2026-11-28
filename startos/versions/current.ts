import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '12110:2',
  releaseNotes: {
    en_US:
      "The Vulkan build now falls back to the CPU when the server's Intel GPU is too old to run models, instead of crash-looping. Check the service logs for the message. Model presets are now sized by the GPU's own memory, and the server is told how many layers to offload, so a capable card is used fully.",
    es_ES:
      'La versión Vulkan ahora recurre a la CPU cuando la GPU Intel del servidor es demasiado antigua para ejecutar modelos, en lugar de reiniciarse sin fin. Consulte el mensaje en los registros del servicio. Los ajustes preestablecidos de modelos ahora se dimensionan según la memoria propia de la GPU, y se indica al servidor cuántas capas descargar en ella, de modo que una tarjeta potente se aproveche por completo.',
    de_DE:
      'Die Vulkan-Variante weicht jetzt auf die CPU aus, wenn die Intel-GPU des Servers zu alt ist, um Modelle auszuführen, statt endlos neu zu starten. Die Meldung steht in den Dienstprotokollen. Die Modellvorgaben richten sich jetzt nach dem eigenen Speicher der GPU, und dem Server wird mitgeteilt, wie viele Schichten ausgelagert werden sollen, sodass eine leistungsfähige Karte voll genutzt wird.',
    pl_PL:
      'Wersja Vulkan przechodzi teraz na procesor, gdy karta Intel w serwerze jest zbyt stara, by uruchamiać modele, zamiast restartować się w pętli. Komunikat znajdziesz w logach usługi. Gotowe ustawienia modeli są teraz dobierane według własnej pamięci karty graficznej, a serwer otrzymuje informację, ile warstw przenieść na GPU, dzięki czemu wydajna karta jest w pełni wykorzystana.',
    fr_FR:
      "La version Vulkan bascule désormais sur le CPU lorsque le GPU Intel du serveur est trop ancien pour exécuter des modèles, au lieu de redémarrer en boucle. Le message figure dans les journaux du service. Les préréglages de modèles sont désormais dimensionnés selon la mémoire propre du GPU, et le serveur reçoit le nombre de couches à déléguer, afin qu'une carte performante soit pleinement exploitée.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
