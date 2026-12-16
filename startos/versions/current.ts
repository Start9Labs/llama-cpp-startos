import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

const links = `[v1.2.0](https://github.com/ggml-org/llama.cpp/releases/tag/v1.2.0) · [b12977…b13368](https://github.com/ggml-org/llama.cpp/compare/b12977...b13368)`

export const current = VersionInfo.of({
  version: '13368:0',
  releaseNotes: {
    en_US: `Updated llama.cpp to v1.2.0 (build b13368).

- New models, including Cohere Transcribe 2.0 speech recognition, NVIDIA Nemotron 3.5 Decision 8B, and the Reverb, Phonon and Fish Audio speech models
- Llama Chat has a redesigned sidebar and settings, tool permission modes, automatic compaction of long conversations, file attachments by @ mention, conversation archiving and Hugging Face sign-in
- MCP in Llama Chat is now off by default: turn on Enable MCP in Llama Chat's settings to keep using MCP servers and browser tools
- Vision models use a lower default maximum image size
- Fixed a stop request being lost while a model loads, and several crashes on oversized batches and short audio
- Faster mixture-of-experts models when their experts do not fit in GPU memory, and faster inference on NVIDIA and Vulkan GPUs

Full release notes: ${links}`,
    es_ES: `Actualiza llama.cpp a v1.2.0 (compilación b13368).

- Nuevos modelos, entre ellos el reconocimiento de voz Cohere Transcribe 2.0, NVIDIA Nemotron 3.5 Decision 8B y los modelos de voz Reverb, Phonon y Fish Audio
- Llama Chat tiene una barra lateral y una configuración rediseñadas, modos de permiso para herramientas, compactación automática de conversaciones largas, archivos adjuntos mediante menciones con @, archivado de conversaciones e inicio de sesión con Hugging Face
- MCP en Llama Chat ahora está desactivado por defecto: active Enable MCP en la configuración de Llama Chat para seguir usando servidores MCP y herramientas del navegador
- Los modelos de visión usan un tamaño máximo de imagen predeterminado menor
- Corregida la pérdida de una solicitud de detención mientras se carga un modelo, y varios cierres inesperados con lotes demasiado grandes y audio corto
- Modelos de mezcla de expertos más rápidos cuando sus expertos no caben en la memoria de la GPU, e inferencia más rápida en GPU NVIDIA y Vulkan

Notas completas: ${links}`,
    de_DE: `Aktualisiert llama.cpp auf v1.2.0 (Build b13368).

- Neue Modelle, darunter die Spracherkennung Cohere Transcribe 2.0, NVIDIA Nemotron 3.5 Decision 8B sowie die Sprachmodelle Reverb, Phonon und Fish Audio
- Llama Chat hat eine überarbeitete Seitenleiste und Einstellungen, Berechtigungsmodi für Werkzeuge, automatische Verdichtung langer Unterhaltungen, Dateianhänge per @-Erwähnung, das Archivieren von Unterhaltungen und die Anmeldung bei Hugging Face
- MCP ist in Llama Chat jetzt standardmäßig aus: Aktivieren Sie Enable MCP in den Einstellungen von Llama Chat, um MCP-Server und Browser-Werkzeuge weiter zu nutzen
- Vision-Modelle verwenden eine niedrigere standardmäßige maximale Bildgröße
- Behoben: Eine Stopp-Anfrage ging verloren, während ein Modell lädt, sowie mehrere Abstürze bei zu großen Batches und kurzem Audio
- Schnellere Mixture-of-Experts-Modelle, wenn ihre Experten nicht in den GPU-Speicher passen, und schnellere Inferenz auf NVIDIA- und Vulkan-GPUs

Vollständige Versionshinweise: ${links}`,
    pl_PL: `Aktualizuje llama.cpp do v1.2.0 (kompilacja b13368).

- Nowe modele, m.in. rozpoznawanie mowy Cohere Transcribe 2.0, NVIDIA Nemotron 3.5 Decision 8B oraz modele mowy Reverb, Phonon i Fish Audio
- Llama Chat ma przeprojektowany pasek boczny i ustawienia, tryby uprawnień narzędzi, automatyczne kompaktowanie długich rozmów, załączanie plików przez wzmiankę @, archiwizowanie rozmów i logowanie przez Hugging Face
- MCP w Llama Chat jest teraz domyślnie wyłączone: włącz Enable MCP w ustawieniach Llama Chat, aby dalej korzystać z serwerów MCP i narzędzi przeglądarki
- Modele wizyjne używają mniejszego domyślnego maksymalnego rozmiaru obrazu
- Naprawiono utratę żądania zatrzymania podczas ładowania modelu oraz kilka awarii przy zbyt dużych partiach i krótkim dźwięku
- Szybsze modele typu mixture-of-experts, gdy ich eksperci nie mieszczą się w pamięci GPU, oraz szybsze wnioskowanie na GPU NVIDIA i Vulkan

Pełne informacje o wydaniu: ${links}`,
    fr_FR: `Met à jour llama.cpp vers v1.2.0 (build b13368).

- Nouveaux modèles, dont la reconnaissance vocale Cohere Transcribe 2.0, NVIDIA Nemotron 3.5 Decision 8B et les modèles vocaux Reverb, Phonon et Fish Audio
- Llama Chat propose une barre latérale et des paramètres repensés, des modes d’autorisation des outils, la compaction automatique des longues conversations, les pièces jointes par mention @, l’archivage des conversations et la connexion à Hugging Face
- MCP est désormais désactivé par défaut dans Llama Chat : activez Enable MCP dans les paramètres de Llama Chat pour continuer à utiliser les serveurs MCP et les outils du navigateur
- Les modèles de vision utilisent une taille d’image maximale par défaut plus faible
- Corrige la perte d’une demande d’arrêt pendant le chargement d’un modèle, ainsi que plusieurs plantages sur des lots trop grands et des fichiers audio courts
- Modèles mixture-of-experts plus rapides lorsque leurs experts ne tiennent pas dans la mémoire du GPU, et inférence plus rapide sur les GPU NVIDIA et Vulkan

Notes de version complètes : ${links}`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
