# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **One repo, four builds.** `VARIANT` (the `Makefile` targets) selects the image, architectures and `hardwareRequirements` for `generic`, `nvidia`, `rocm` and `vulkan`. Bump `upstreamTag` in `startos/manifest/index.ts` once; every variant follows.
- **Don't widen the AMD matcher to a bare `amdgpu` match.** ROCm fails on integrated Radeon, and StartOS's regex engine has no lookahead to exclude them, so it stays a positive allowlist of discrete product names.
- **New presets go in `startos/actions/presets.ts`**, with `minMemoryGB` set to the weights plus roughly 25% for the KV cache, and must pass `UPDATING.md`'s preset check: a public, ungated repo, the publisher's own where one exists.
- **Never write a preset's repo into `store.json`.** A preset is saved by id and resolved against `presets.ts` at start, so changing a preset's repo needs no migration — move the old one into `formerRepos`, which keeps cached copies in use. Never delete a preset id either: a saved selection of it raises the Set Model task.
- **Keep the Web UI host on Basic auth and the API host on Bearer.** One binding takes one `ProxyAuth`, and StartOS enforces it on the bridge address too, so moving siblings to `api-multi` or merging the hosts locks out browsers or other services.
