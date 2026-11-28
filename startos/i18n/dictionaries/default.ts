export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Removed ${model}, which the selected preset no longer uses.': 64,
  'llama.cpp cannot use this GPU, so it is running on the CPU instead.': 65,
  'Starting llama.cpp!': 0,
  'llama.cpp API': 1,
  'The llama.cpp API is ready': 2,
  'The llama.cpp API is not ready': 3,
  'No model selected. Run the "Set Model" action.': 4,

  // interfaces.ts
  'Web UI': 5,
  'The built-in chat UI, for your browser. Log in as "admin" with the password from Set UI Password.': 6,
  'OpenAI-compatible API': 54,
  'For OpenAI-compatible clients and apps. Requires the key from the API Key action. Append /v1 to the address.': 55,

  // actions/setModel.ts
  'Set Model': 7,
  'Pick a curated GGUF preset sized for your hardware, or supply a custom HuggingFace model. The model will be downloaded on first startup if not already cached.': 8,
  'Changing the model will restart the service and may require downloading a new model.': 9,
  Configuration: 10,
  'HuggingFace repo': 11,
  'A HuggingFace GGUF repo, optionally with a quant tag (e.g. Qwen/Qwen2.5-7B-Instruct-GGUF:Q4_K_M).': 12,
  'HuggingFace file (optional)': 13,
  'Specific GGUF filename inside the repo. Leave empty to let llama-server pick.': 14,
  'Context size': 15,
  'Maximum context length in tokens. 0 uses the model default.': 16,
  'GPU layers': 17,
  'Number of model layers to offload to GPU. -1 (the default) lets llama.cpp fit as many as free GPU memory allows; 999 forces every layer. Ignored on the generic CPU variant.': 18,
  'Extra arguments': 19,
  'Additional llama-server flags, space-separated. Advanced — split on whitespace, so quoted values will not survive.': 20,
  Custom: 21,
  "Presets too large for this server's memory are disabled.": 46,
  'needs about ${memory} GB of memory': 47,
  'any HuggingFace GGUF model, with your own context size, GPU layers and server flags': 48,
  'That downloaded model is no longer in the cache.': 53,
  'Delete other downloaded models': 61,
  'Remove every downloaded model except the one selected here and its draft model, freeing their disk space. A deleted model downloads again if you select it later.': 62,
  'Downloaded models use ${size} of disk.': 63,

  // model preset labels
  'Llama 3.2 1B Instruct': 22,
  'Llama 3.2 3B Instruct': 23,
  'Qwen2.5 7B Instruct': 24,
  'Llama 3.1 8B Instruct': 25,
  'Qwen2.5 14B Instruct': 26,
  'Qwen3 30B-A3B Instruct': 27,
  'Mistral Small 3.2 24B Instruct': 28,
  'Qwen2.5 32B Instruct': 29,
  'Llama 3.3 70B Instruct': 30,

  // actions/deleteModelCache.ts
  'Delete Model Cache': 31,
  'Remove a downloaded GGUF model from the cache to free up disk space': 32,
  'Cached model': 33,
  'Every downloaded file of the selected HuggingFace repo is removed. The model currently in use cannot be deleted; switch to another model first.': 34,
  'This will permanently delete the cached model. It will be re-downloaded if selected again.': 35,
  'The model cache is empty.': 41,
  'That model is no longer in the cache.': 42,
  'This model is currently in use. Switch to another model with "Set Model" first.': 43,
  'Model Deleted': 44,
  'Removed ${model}, freeing ${size}.': 45,

  // actions/setUiPassword.ts
  'Set UI Password': 36,
  'Generate a new password for logging in to the llama.cpp web UI. The username is always "admin".': 37,
  'This replaces any existing password. Update saved logins after running it.': 38,
  'UI Password': 49,
  'Use these credentials to log in to the llama.cpp web UI in your browser.': 50,
  Username: 51,
  Password: 52,

  // actions/apiKey.ts
  'Generate a new key': 56,
  'Replace the key. Clients outside StartOS must be updated with the new one; services on this server pick it up when they restart.': 57,
  'API Key': 58,
  'Show the key for the OpenAI-compatible API interface, or generate a new one.': 59,
  'Send this key as "Authorization: Bearer <key>" to the OpenAI-compatible API interface. In most clients, set the base URL to that interface\'s address with /v1 appended and paste this as the API key.': 60,

  // init/initializeService.ts
  'Generate a password to log in to the llama.cpp web UI': 39,
  'Select which AI model llama.cpp should serve': 40,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
