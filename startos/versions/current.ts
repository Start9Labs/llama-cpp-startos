import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { optionName, splitExtraArgs } from '../utils'

// A deprecated no-op through b12110; from b12359 llama-server refuses to
// start with it.
const defragFlags = ['-dt', '--defrag-thold']

// A spelling not followed by a number is another option's value at b12110.
function withoutDefrag(args: string[]) {
  const kept: string[] = []
  for (let i = 0; i < args.length; i++) {
    const next = args[i + 1]
    if (
      defragFlags.includes(optionName(args[i])) &&
      next !== undefined &&
      !Number.isNaN(parseFloat(next))
    ) {
      i++
    } else kept.push(args[i])
  }
  return kept
}

const cleanExtraArgs = <S extends { extraArgs?: string }>(s: S): S => {
  if (!s.extraArgs) return s
  const args = splitExtraArgs(s.extraArgs)
  const kept = withoutDefrag(args)
  if (kept.length === args.length) return s
  return { ...s, extraArgs: kept.join(' ') || undefined }
}

const links = `[v1.0.0](https://github.com/ggml-org/llama.cpp/releases/tag/v1.0.0) · [v1.1.0](https://github.com/ggml-org/llama.cpp/releases/tag/v1.1.0) · [b12110…b12774](https://github.com/ggml-org/llama.cpp/compare/b12110...b12774)`

export const current = VersionInfo.of({
  version: '12774:0',
  releaseNotes: {
    en_US: `Updated llama.cpp to v1.1.0 (build b12774).

- Redesigned chat web UI, now called Llama Chat: chat groups, message search, voice messages and dictation, a live markdown editor and a faster first load
- New models, including Kimi-K3.1, MiniMax-M3.1, Ripple and Inkling 2, and an OpenAI-compatible text-to-speech endpoint for speech models
- Faster inference on NVIDIA, AMD and Intel GPUs and on ARM CPUs, and an optional FP8 KV cache that uses less memory
- Hardened the server against cross-site requests and server-side request forgery
- llama.cpp no longer accepts \`--defrag-thold\`; it is removed from your extra arguments so the server keeps starting

Full release notes: ${links}`,
    es_ES: `Actualiza llama.cpp a v1.1.0 (compilación b12774).

- Interfaz web de chat rediseñada, ahora llamada Llama Chat: grupos de chats, búsqueda de mensajes, mensajes de voz y dictado, un editor de markdown en vivo y una primera carga más rápida
- Nuevos modelos, entre ellos Kimi-K3.1, MiniMax-M3.1, Ripple e Inkling 2, y un endpoint de texto a voz compatible con OpenAI para modelos de voz
- Inferencia más rápida en GPU NVIDIA, AMD e Intel y en CPU ARM, y una caché KV FP8 opcional que usa menos memoria
- Servidor reforzado contra solicitudes entre sitios y falsificación de solicitudes del lado del servidor
- llama.cpp ya no acepta \`--defrag-thold\`; se elimina de sus argumentos adicionales para que el servidor siga arrancando

Notas completas: ${links}`,
    de_DE: `Aktualisiert llama.cpp auf v1.1.0 (Build b12774).

- Überarbeitete Chat-Weboberfläche, jetzt Llama Chat genannt: Chat-Gruppen, Nachrichtensuche, Sprachnachrichten und Diktat, ein Live-Markdown-Editor und ein schnellerer erster Start
- Neue Modelle, darunter Kimi-K3.1, MiniMax-M3.1, Ripple und Inkling 2, sowie ein OpenAI-kompatibler Text-to-Speech-Endpunkt für Sprachmodelle
- Schnellere Inferenz auf NVIDIA-, AMD- und Intel-GPUs sowie ARM-CPUs und ein optionaler FP8-KV-Cache mit geringerem Speicherbedarf
- Server gegen Cross-Site-Anfragen und Server-Side Request Forgery gehärtet
- llama.cpp akzeptiert \`--defrag-thold\` nicht mehr; es wird aus Ihren zusätzlichen Argumenten entfernt, damit der Server weiter startet

Vollständige Versionshinweise: ${links}`,
    pl_PL: `Aktualizuje llama.cpp do v1.1.0 (kompilacja b12774).

- Przeprojektowany webowy interfejs czatu, teraz pod nazwą Llama Chat: grupy czatów, wyszukiwanie wiadomości, wiadomości głosowe i dyktowanie, edytor markdown na żywo i szybsze pierwsze ładowanie
- Nowe modele, m.in. Kimi-K3.1, MiniMax-M3.1, Ripple i Inkling 2, oraz zgodny z OpenAI endpoint zamiany tekstu na mowę dla modeli mowy
- Szybsze wnioskowanie na kartach NVIDIA, AMD i Intel oraz procesorach ARM, a także opcjonalna pamięć podręczna KV w FP8, która zużywa mniej pamięci
- Wzmocniona ochrona serwera przed żądaniami międzywitrynowymi i fałszowaniem żądań po stronie serwera
- llama.cpp nie akceptuje już \`--defrag-thold\`; flaga zostaje usunięta z dodatkowych argumentów, aby serwer nadal się uruchamiał

Pełne informacje o wydaniu: ${links}`,
    fr_FR: `Met à jour llama.cpp vers v1.1.0 (version b12774).

- Interface web de chat repensée, désormais appelée Llama Chat : groupes de discussions, recherche de messages, messages vocaux et dictée, éditeur markdown en direct et premier chargement plus rapide
- Nouveaux modèles, dont Kimi-K3.1, MiniMax-M3.1, Ripple et Inkling 2, et un point de terminaison de synthèse vocale compatible OpenAI pour les modèles vocaux
- Inférence plus rapide sur les GPU NVIDIA, AMD et Intel et sur les CPU ARM, et un cache KV FP8 optionnel qui utilise moins de mémoire
- Serveur renforcé contre les requêtes intersites et la falsification de requêtes côté serveur
- llama.cpp n'accepte plus \`--defrag-thold\` ; il est retiré de vos arguments supplémentaires pour que le serveur continue de démarrer

Notes de version complètes : ${links}`,
  },
  migrations: {
    up: async ({ effects }) => {
      await storeJson.update(effects, (store) => {
        if (!store) return null
        const custom = store.modelSelection?.custom
        return {
          ...store,
          settingsArgs: store.settingsArgs && withoutDefrag(store.settingsArgs),
          modelSelection: store.modelSelection && {
            ...store.modelSelection,
            custom: custom && cleanExtraArgs(custom),
          },
          modelSettings: store.modelSettings?.map(cleanExtraArgs),
        }
      })
    },
    down: IMPOSSIBLE,
  },
})
