import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

const links = `[v1.1.1](https://github.com/ggml-org/llama.cpp/releases/tag/v1.1.1) · [b12774…b12977](https://github.com/ggml-org/llama.cpp/compare/b12774...b12977)`

export const current = VersionInfo.of({
  version: '12977:0',
  releaseNotes: {
    en_US: `Updated llama.cpp to v1.1.1 (build b12977).

- New models, including Qwen4-35B-A3B, Amazon Ergo, MiniCPM5 MoE and Apertus v1.5
- Llama Chat can move a long-running shell command to the background, show its output and stop it, and lists a conversation's background tasks under the chat form
- Llama Chat can share a conversation to a Hugging Face dataset, shows every image of a conversation in one slideshow, and picks up a reply that dropped while the page was away
- Fixed generation stalling after a checkpoint restore at temperature 0, and cross-origin requests failing when several allowed origins are configured
- Faster inference on NVIDIA, AMD and Vulkan GPUs

Full release notes: ${links}`,
    es_ES: `Actualiza llama.cpp a v1.1.1 (compilación b12977).

- Nuevos modelos, entre ellos Qwen4-35B-A3B, Amazon Ergo, MiniCPM5 MoE y Apertus v1.5
- Llama Chat puede pasar a segundo plano un comando de shell de larga duración, mostrar su salida y detenerlo, y lista las tareas en segundo plano de una conversación bajo el formulario del chat
- Llama Chat puede compartir una conversación en un dataset de Hugging Face, muestra todas las imágenes de una conversación en una sola presentación y recupera una respuesta que se cortó mientras la página no estaba activa
- Corregido el bloqueo de la generación tras restaurar un punto de control con temperatura 0, y el fallo de las solicitudes entre orígenes cuando se configuran varios orígenes permitidos
- Inferencia más rápida en GPU NVIDIA, AMD y Vulkan

Notas completas: ${links}`,
    de_DE: `Aktualisiert llama.cpp auf v1.1.1 (Build b12977).

- Neue Modelle, darunter Qwen4-35B-A3B, Amazon Ergo, MiniCPM5 MoE und Apertus v1.5
- Llama Chat kann einen lang laufenden Shell-Befehl in den Hintergrund verschieben, seine Ausgabe anzeigen und ihn beenden, und listet die Hintergrundaufgaben einer Unterhaltung unter dem Chat-Formular auf
- Llama Chat kann eine Unterhaltung in ein Hugging-Face-Dataset teilen, zeigt alle Bilder einer Unterhaltung in einer Diashow und setzt eine Antwort fort, die abbrach, während die Seite nicht aktiv war
- Behoben: Generierung blieb nach dem Wiederherstellen eines Checkpoints bei Temperatur 0 hängen, und Cross-Origin-Anfragen schlugen fehl, wenn mehrere erlaubte Origins konfiguriert sind
- Schnellere Inferenz auf NVIDIA-, AMD- und Vulkan-GPUs

Vollständige Versionshinweise: ${links}`,
    pl_PL: `Aktualizuje llama.cpp do v1.1.1 (kompilacja b12977).

- Nowe modele, m.in. Qwen4-35B-A3B, Amazon Ergo, MiniCPM5 MoE i Apertus v1.5
- Llama Chat potrafi przenieść długo działające polecenie powłoki do tła, pokazać jego wyjście i je zatrzymać, a zadania w tle danej rozmowy wyświetla pod formularzem czatu
- Llama Chat potrafi udostępnić rozmowę w zbiorze danych Hugging Face, pokazuje wszystkie obrazy rozmowy w jednym pokazie slajdów i wznawia odpowiedź przerwaną, gdy strona była nieaktywna
- Naprawiono zatrzymywanie się generowania po przywróceniu punktu kontrolnego przy temperaturze 0 oraz błędy żądań międzydomenowych przy kilku skonfigurowanych dozwolonych źródłach
- Szybsze wnioskowanie na kartach NVIDIA, AMD i Vulkan

Pełne informacje o wydaniu: ${links}`,
    fr_FR: `Met à jour llama.cpp vers v1.1.1 (version b12977).

- Nouveaux modèles, dont Qwen4-35B-A3B, Amazon Ergo, MiniCPM5 MoE et Apertus v1.5
- Llama Chat peut passer en arrière-plan une commande shell longue, afficher sa sortie et l'arrêter, et liste les tâches en arrière-plan d'une conversation sous le formulaire de chat
- Llama Chat peut partager une conversation dans un dataset Hugging Face, affiche toutes les images d'une conversation dans un seul diaporama et reprend une réponse interrompue pendant que la page était inactive
- Correction du blocage de la génération après la restauration d'un point de contrôle à température 0, et de l'échec des requêtes cross-origin lorsque plusieurs origines autorisées sont configurées
- Inférence plus rapide sur les GPU NVIDIA, AMD et Vulkan

Notes de version complètes : ${links}`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
