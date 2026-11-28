<p align="center">
  <img src="icon.png" alt="llama.cpp Logo" width="21%">
</p>

# llama.cpp on StartOS

> Everything not listed in this document should behave the same as upstream
> llama.cpp. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[llama.cpp](https://github.com/ggml-org/llama.cpp) runs large language models locally and serves them over an OpenAI-compatible API. This package ships one build per accelerator, sizes its model presets to the hardware it finds, and puts authentication in front of a server that has none of its own.

- **Upstream repo:** <https://github.com/ggml-org/llama.cpp>
- **Wrapper repo:** <https://github.com/Start9Labs/llama-cpp-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

Requires StartOS 0.4.1 or later.

The upstream image runs with its CA store upgraded by the root `Dockerfile` (a temporary layer that comes out once upstream ships an image built on a fixed store). **The package is built four times** — one variant per accelerator — and StartOS installs whichever matches your hardware. Images are pinned to the upstream build at a stable release's commit; the package's upstream version is that build number with the `b` prefix removed.

| Variant   | Upstream image | Architectures   | Selected when                                |
| --------- | -------------- | --------------- | -------------------------------------------- |
| `generic` | CPU server     | x86_64, aarch64 | Nothing more specific matches — the fallback |
| `nvidia`  | CUDA server    | x86_64, aarch64 | An NVIDIA GPU on the `nvidia` driver         |
| `rocm`    | ROCm server    | x86_64          | A **discrete** AMD GPU on `amdgpu`           |
| `vulkan`  | Vulkan server  | x86_64, aarch64 | An Intel GPU on the `i915` driver            |

Selection is StartOS's, from the hardware requirements each variant declares; the most specific compatible one wins, and `generic` is the only variant with no requirement.

The AMD requirement matches discrete cards by product name rather than excluding integrated ones, because ROCm is unreliable on integrated Radeon graphics and the matcher has no way to express an exclusion.

| Subcontainer                                                   | Purpose                                          |
| -------------------------------------------------------------- | ------------------------------------------------ |
| `llama-cpp-sub`                                                | The `primary` daemon, and the one to `attach` to |
| `detect-backend`, `detect-nvidia`, `detect-rocm`, `detect-mem` | Temporary; used to size the model presets        |

## Volume and Data Layout

One volume, and most of it is downloaded models.

| Volume   | Mount Point | Purpose                                                                                    |
| -------- | ----------- | ------------------------------------------------------------------------------------------ |
| `main`   | `/data`     | `store.json`, the GGUF model cache under `models/`, and HuggingFace's own cache            |
| `public` | (none)      | `credentials.json` with the API key; dependent services mount it read-only to read the key |

Models are the bulk of it — a single quantized model runs from roughly one to forty gigabytes depending on size.

llama.cpp keeps the cache in the HuggingFace hub layout: each repo is `models/models--<org>--<repo>/`, with the weights in `blobs/` and `snapshots/<commit>/<file>.gguf` as symlinks into them. Deleting a file under `snapshots/` frees nothing; a model's space is reclaimed by removing its whole repo folder.

## File Models

Two models. Two of `store.json`'s keys decide whether the service can run at all; the others only exist so a form can remember what you last told it.

| File               | Format | Modelled                | Written by                                 |
| ------------------ | ------ | ----------------------- | ------------------------------------------ |
| `store.json`       | JSON   | Yes — `FileHelper.json` | The Set Model and Set UI Password actions  |
| `credentials.json` | JSON   | Yes — `FileHelper.json` | Init (when missing) and the API Key action |

| Key              | Notes                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `model`          | The model to serve: `{preset}` for a curated preset, `{hfRepo, hfFile}` for anything else       |
| `settingsArgs`   | The `llama-server` flags after the model's own (context, GPU layers, extras), from Set Model    |
| `uiPassword`     | The password for the proxy's basic auth; the username is always `admin`                         |
| `modelSelection` | What the Set Model form last submitted, so it can be prefilled next time — read by nothing else |
| `modelSettings`  | Context size, GPU layers and extra flags last used for each model — read only by Set Model      |

Nothing else writes the file, and neither `model` nor `uiPassword` is defaulted — both are absent until you run their action, and each absence raises a task.

`credentials.json` on the `public` volume holds one key, `apiKey`: the Bearer token for the OpenAI-compatible API interface. Init generates it (32 alphanumeric characters) whenever it is missing — on install, on update from a version without it, or after it is deleted — so it is never empty while the service runs.

Quant tags match whole tokens when identifying cached weights: `F16` does not select a `BF16` file.

`modelSelection` holds the chosen `selection` plus a `custom` object with the last Custom submission's fields; picking another entry leaves `custom` in place so Custom stays prefilled. `modelSettings` is a list of `{preset}` or `{hfRepo, hfFile}` entries with `ctx`, `ngl` and `extraArgs`, one per model, replaced on each submit of that model. A preset entry matches its preset; a repo entry matches by the weights it resolves to — the same cached file, or the same quant tag before download — so a Custom model keeps its settings once it shows up as a downloaded entry, and one that is a preset's quant counts as that preset. Stores from before `modelSettings` fall back to `modelSelection.custom`. The daemon reads neither, so they cannot disagree with `model` about what is actually running — at worst they prefill a form with a stale answer.

**A preset's repo is resolved at every start, never saved.** `main.ts` looks the preset up in `startos/actions/presets.ts` and serves its `hfRepo`, unless those weights are not cached and a repo in its `formerRepos` has them cached, in which case it serves that one. A preset whose upstream repo is withdrawn therefore moves to its replacement on the next start for everyone without the old weights, restores included, while a server that already downloaded it keeps using its copy: llama-server falls back to cached files when HuggingFace refuses the repo. Once the current repo is cached, `main.ts` deletes unused former repos' folders before starting; a folder that also holds another quant, or is the effective main or draft model's repo (including overrides in Extra arguments), is kept. A split model counts as cached only with every part on disk, so an interrupted download never displaces a complete copy.

**No configuration file reaches the application.** Two environment variables are set, both redirecting caches onto the volume so downloaded weights survive a container rebuild:

| Variable      | Value               |
| ------------- | ------------------- |
| `LLAMA_CACHE` | `/data/models`      |
| `HF_HOME`     | `/data/huggingface` |

Everything else about how the model is served is in `settingsArgs`, and the package always appends the host and port itself so the server binds where the interface expects it.

## Dependencies

None.

## Network Access and Interfaces

Two interfaces, on two hosts that both forward to llama-server's internal port 8080. They serve the same thing — the OpenAI-compatible API and the built-in chat UI — and differ only in the credential the StartOS proxy demands.

| Interface             | Id           | Host        | Type | Internal port | Auth at the proxy                        |
| --------------------- | ------------ | ----------- | ---- | ------------- | ---------------------------------------- |
| Web UI                | `api`        | `api-multi` | ui   | 8080          | Basic, `admin` + `uiPassword`            |
| OpenAI-compatible API | `openai-api` | `api-key`   | api  | 8080          | Bearer, `apiKey` from `credentials.json` |

**Authentication is added by StartOS, not by llama.cpp.** Each binding sets `proxy.auth`; TLS uses the HTTP protocol's default wrapper. The server itself runs keyless. Since StartOS 0.4.1 the proxy enforces a binding's auth on its plaintext bridge address (`10.0.3.1:<port>`) as well as on the LAN, so other services are challenged like any other client. Browsers can only answer a Basic challenge and OpenAI clients only send a Bearer key, which is why there are two hosts.

- **Web UI:** until a password is set the binding is configured with an empty one — which never serves anything, because the service is blocked from starting by a `critical` task at the same time.
- **OpenAI-compatible API:** the binding exists only once the key does; init creates it before the interfaces are set. Dependent services resolve this host's bridge address (`apiKeyHostId`, `apiPort` from `startos/utils.ts`) and read the key from the `public` volume. A key of the wrong type or value gets `401` with `WWW-Authenticate: Bearer`.

## Installation and First-Run Flow

Install writes nothing and leaves the service stopped. **Two `critical` tasks** must be cleared before it can run.

1. **Set UI Password** — until then there is no credential in front of the API.
2. **Set Model** — until then there is nothing to serve.

Both are raised by a condition rather than at install time, so they reappear if either value is later cleared. After completing both tasks, start the service from the dashboard.

The first start after choosing a model **downloads it**, which is why the health check allows an hour before reporting failure. A large model on a slow connection can take most of that.

## Actions

Four actions, all user-facing.

### Set Model

Chooses what the server runs — either a curated preset or a model of your own.

- **What it changes:** `model`, `settingsArgs` and `modelSelection` in `store.json`, replacing each entirely, and the chosen model's entry in `modelSettings`.
- **Cost:** seconds to write, then a restart — and, if the model is not already cached, a download that can take a long time.
- **Repeat safety:** safe to re-run. Switching back to a previously used model is fast, because the old one is still cached.
- **Every entry has its own context size, GPU layers and extra flags**, prefilled with what that model last ran with (`modelSettings`), or with the preset's context and GPU layers `-1` the first time. `-1` leaves `-ngl` unset, so llama.cpp fits the layers to free GPU memory; any explicit `-ngl` turns that fitting off. Switching to another model and back keeps them.
- **The form reopens on the running model**, which stays selectable: change its settings and submit to restart with them. Submitting it unchanged writes the same `model` and `settingsArgs` and does not restart. With nothing chosen yet the form falls back to the hardware-filtered default.
- **Presets are filtered to your hardware.** The form reads the accelerator's memory — VRAM on NVIDIA and ROCm, system memory otherwise — and disables other presets that would not fit. The selected model stays enabled even above that estimate; with no selection, the form defaults to the smallest preset that fits. The field's help text lists every preset with the memory it needs. The estimate is the quantized weights plus roughly a quarter for the context cache.
- **Models already downloaded to the volume appear in the same list**, so a model you fetched before can be reselected without retyping its repo or re-downloading it. A downloaded file that is a preset's quant stays under that preset, while other quants of the same repo get their own entries. A downloaded entry is passed to `llama-server` as `-hf <org>/<repo> -hff <file>` so the exact cached quant is reused; a first-time downloaded entry defaults to an 8192-token context. When the entry is the running model, its repo and file arguments are kept as they were written.
- **The form shows how much disk downloaded models use**, under the model list.
- **Delete other downloaded models**, off by default, removes every cache entry except the selected model and its draft model after saving the selection, as Delete Model Cache would one at a time. A selected preset keeps all its cached copies until its next start removes the superseded ones.
- **Custom** takes a HuggingFace GGUF repo, optionally a specific file, a context size, a GPU-layer count, and extra server flags. Those extra flags are split on whitespace, so a quoted value with spaces will not survive.

### Set UI Password

Generates the password for the API and chat UI.

- **What it changes:** `uiPassword` in `store.json`, and through it the binding's basic-auth credential.
- **Cost:** seconds, then a restart.
- **Repeat safety:** safe to re-run, but it **replaces** the existing password — every saved client login has to be updated. When a password already exists it asks for confirmation first; the first run does not.
- **Outputs:** the username `admin` and the new password.

### API Key

Shows the Bearer key for the OpenAI-compatible API interface.

- **Input:** one toggle, **Generate a new key**, off by default.
- **What it changes:** nothing when the toggle is off. When on — or when no key exists — it writes a new `apiKey` to `credentials.json`, which rebinds the API host with the new token. llama-server does not restart.
- **Repeat safety:** safe to re-run. Rotating breaks every client still sending the old key; dependent StartOS services that read the key reactively pick up the new one when they restart.
- **Outputs:** the key, masked and copyable.

### Delete Model Cache

Removes one downloaded model to reclaim disk.

- **What it changes:** deletes the chosen `models--<org>--<repo>` folder from `/data/models` — every quantization downloaded from that repo goes with it. The form lists the cached repos with their size on disk, plus any loose `*.gguf` files left by older builds; it never takes a free-form path, and nothing is preselected.
- **Models in use cannot be deleted.** The main and speculative draft repos the server is started with are disabled in the form and refused if submitted. A selected preset also protects cached copies of its current and former repos until another model is selected: a download can change which repo a future start would choose without changing the running server. Repeated HuggingFace options use the last value, matching llama-server. llama-server holds these models open, so the space would not come back until a restart, and the restart would download them again. Switch models with Set Model first.
- **Repeat safety:** fails with an error if the chosen model is no longer in the cache, rather than reporting success.
- **Outputs:** the repo removed and the space freed.
- **Not reversible**, but not destructive either — the model is re-downloaded if selected again.

## Tasks

Two tasks, both raised by a condition rather than at install, and both blocking.

| Task            | Severity   | Raised when                   | Cleared when    |
| --------------- | ---------- | ----------------------------- | --------------- |
| Set UI Password | `critical` | Whenever no password is set   | The action runs |
| Set Model       | `critical` | Whenever no model is selected | The action runs |

Because they are conditional, clearing either value later raises its task again rather than leaving the service running unauthenticated or idle.

## Health Checks

One check, on the daemon.

| Check                     | Method                                   | Grace Period |
| ------------------------- | ---------------------------------------- | ------------ |
| `primary` "llama.cpp API" | HTTP GET `/health` on port 8080 succeeds | 1 hour       |

**The hour-long grace is for the model download**, which happens on the first start after a selection and is bounded only by size and bandwidth. The server opens its port before loading the model, but `/health` returns HTTP 503 until loading completes; an open port alone is not readiness. The probe runs inside `llama-cpp-sub`, bypassing the proxy's authentication. A failure after the grace period calls for checking download errors, available memory, and the daemon logs.

With no model selected the daemon idles rather than exiting, and the check's failure message names the action to run — so an unconfigured install reports what to do rather than looking broken.

## Backups and Restore

The `main` and `public` volumes are backed up — `sdk.Backups.ofVolumes('main', 'public')` — with one exclusion: `setOptions({ exclude: ['models/'] })` leaves out `/data/models`, the model cache. No dump step.

- **Included:** `store.json` with the model selection and password, and `credentials.json` with the API key, so dependent services keep working after a restore.
- **Excluded:** every downloaded model. Weights are re-downloadable from upstream, so the backup stays small rather than being dominated by the cache.
- **Restore:** the selection, password and API key come back and no tasks are raised. The selected model is downloaded again on the first start, inside the health check's one-hour grace.

## Limitations and Differences

1. **Two settings are required before the service does anything**, and each is enforced by a blocking task rather than defaulted.
2. **Authentication is the reverse proxy's, not llama.cpp's.** Browsers log in to the Web UI interface with Basic auth; API clients send the API key as a Bearer token to the OpenAI-compatible API interface. Neither credential works on the other interface.
3. **Which accelerator variant you get is decided by StartOS**, from the hardware present; it is not a setting.
4. **Integrated AMD graphics fall back to the generic CPU build.** ROCm is matched only for discrete cards.
5. **The Vulkan variant matches Intel GPUs only**, on the `i915` driver.
   StartOS cannot tell usable Intel GPUs from old ones by product name, so the Vulkan build wraps `llama-server` in `utils.ts` `vulkanFallbackScript`: if it exits with `Unsupported device` or `does not support 16-bit storage` (e.g. an Intel Bay Trail iGPU), it restarts once with `--device none` and logs a notice. Any other failure exits as before. It retries Vulkan first on every start.
6. **Model presets are filtered by detected memory**, and the fit estimate is approximate — a preset that is enabled can still be tight at large context sizes.
7. **Extra server flags are split on whitespace**, so quoted arguments containing spaces do not survive.
8. **Models are excluded from backups.** After a restore, the selected model downloads again on first start.
9. **Downloaded models are listed by repo and file.** A cached file matching a curated preset's quant is not duplicated; other quants from the same repo remain separate entries. Settings are remembered per model, so deleting a model with Delete Model Cache and downloading it again keeps them.
10. **Saved inference states are upstream-version-specific.** Custom `--slot-save-path` caches may need to be recreated after an update; the package does not convert them. This does not affect downloaded GGUF weights or `store.json`.
11. **A Custom or downloaded model's HuggingFace repo must stay public.** If its publisher withdraws or gates it, `llama-server` logs `get_repo_commit: error: GET failed (401)` and fails to start unless that model's weights are already cached. Choose another model in Set Model. Presets are moved to a public repo by a package update instead.

---

## Quick Reference for AI Consumers

```yaml
package_id: llama-cpp
image: ghcr.io/ggml-org/llama.cpp + root Dockerfile (CA store upgrade) # server, server-cuda, server-rocm, or server-vulkan per variant
architectures:
  - x86_64
  - aarch64 # not for the rocm variant
subcontainers:
  - llama-cpp-sub # the running daemon
  - detect-backend # temporary; preset sizing
  - detect-nvidia # temporary; preset sizing
  - detect-rocm # temporary; preset sizing
  - detect-mem # temporary; preset sizing
volumes:
  main: /data
  public: null # credentials.json, read by dependents
file_models:
  - store.json
  - credentials.json
startos_managed_env_vars:
  - LLAMA_CACHE
  - HF_HOME
dependencies: []
interfaces:
  api: { type: ui, host: api-multi, port: 8080 } # Basic at the edge, username "admin"
  openai-api: { type: api, host: api-key, port: 8080 } # Bearer at the edge, key in public/credentials.json
actions:
  - set-model
  - set-ui-password
  - api-key
  - delete-model-cache
tasks:
  - { action: set-ui-password, severity: critical }
  - { action: set-model, severity: critical }
health_checks:
  - primary # displayed "llama.cpp API"; 1-hour grace covers the model download
```
