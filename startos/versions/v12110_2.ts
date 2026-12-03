import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'

// No earlier release passed `-ngl` (its GPU check read the build-time
// VARIANT), so a saved 999 always ran as llama.cpp's automatic fit. Keep it
// that way: 999 becomes the new -1 default, which leaves `-ngl` unset.
const keepAutoFit = <S extends { ngl: number }>(s: S): S =>
  s.ngl === 999 ? { ...s, ngl: -1 } : s

export const v_12110_2 = VersionInfo.of({
  version: '12110:2',
  releaseNotes: {
    en_US:
      "The Vulkan build now falls back to the CPU when the server's Intel GPU is too old to run models, instead of crash-looping; the service logs say when it does. Model presets are now sized by the GPU's own memory. GPU layers now default to -1, which lets llama.cpp fit the model to free GPU memory, and a number you set there is now applied.",
    es_ES:
      'La versión Vulkan ahora recurre a la CPU cuando la GPU Intel del servidor es demasiado antigua para ejecutar modelos, en lugar de reiniciarse sin fin; los registros del servicio lo indican cuando ocurre. Los ajustes preestablecidos de modelos ahora se dimensionan según la memoria propia de la GPU. Las capas de GPU ahora tienen -1 como valor predeterminado, que deja que llama.cpp ajuste el modelo a la memoria libre de la GPU, y un número que establezca ahí ahora se aplica.',
    de_DE:
      'Die Vulkan-Variante weicht jetzt auf die CPU aus, wenn die Intel-GPU des Servers zu alt ist, um Modelle auszuführen, statt endlos neu zu starten; die Dienstprotokolle vermerken das. Die Modellvorgaben richten sich jetzt nach dem eigenen Speicher der GPU. GPU-Layer stehen jetzt standardmäßig auf -1, womit llama.cpp das Modell an den freien GPU-Speicher anpasst, und eine dort eingetragene Zahl wird jetzt angewendet.',
    pl_PL:
      'Wersja Vulkan przechodzi teraz na procesor, gdy karta Intel w serwerze jest zbyt stara, by uruchamiać modele, zamiast restartować się w pętli; logi usługi informują, kiedy to nastąpi. Gotowe ustawienia modeli są teraz dobierane według własnej pamięci karty graficznej. Warstwy GPU mają teraz domyślnie wartość -1, dzięki której llama.cpp dopasowuje model do wolnej pamięci GPU, a liczba ustawiona przez Ciebie jest teraz stosowana.',
    fr_FR:
      'La version Vulkan bascule désormais sur le CPU lorsque le GPU Intel du serveur est trop ancien pour exécuter des modèles, au lieu de redémarrer en boucle ; les journaux du service le signalent. Les préréglages de modèles sont désormais dimensionnés selon la mémoire propre du GPU. Les couches GPU valent désormais -1 par défaut, ce qui laisse llama.cpp ajuster le modèle à la mémoire GPU libre, et un nombre que vous y indiquez est désormais appliqué.',
  },
  migrations: {
    up: async ({ effects }) => {
      await storeJson.update(effects, (store) => {
        if (!store) return null
        const custom = store.modelSelection?.custom
        return {
          ...store,
          modelSelection: store.modelSelection && {
            ...store.modelSelection,
            custom: custom && keepAutoFit(custom),
          },
          modelSettings: store.modelSettings?.map(keepAutoFit),
        }
      })
    },
    down: IMPOSSIBLE,
  },
})
