import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '12110:2',
  releaseNotes: {
    en_US:
      "The Vulkan build now falls back to the CPU when the server's Intel GPU is too old to run models, instead of crash-looping. Check the service logs for the message.",
    es_ES:
      'La versión Vulkan ahora recurre a la CPU cuando la GPU Intel del servidor es demasiado antigua para ejecutar modelos, en lugar de reiniciarse sin fin. Consulte el mensaje en los registros del servicio.',
    de_DE:
      'Die Vulkan-Variante weicht jetzt auf die CPU aus, wenn die Intel-GPU des Servers zu alt ist, um Modelle auszuführen, statt endlos neu zu starten. Die Meldung steht in den Dienstprotokollen.',
    pl_PL:
      'Wersja Vulkan przechodzi teraz na procesor, gdy karta Intel w serwerze jest zbyt stara, by uruchamiać modele, zamiast restartować się w pętli. Komunikat znajdziesz w logach usługi.',
    fr_FR:
      'La version Vulkan bascule désormais sur le CPU lorsque le GPU Intel du serveur est trop ancien pour exécuter des modèles, au lieu de redémarrer en boucle. Le message figure dans les journaux du service.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
