# Updating the upstream version

This package wraps [`ggml-org/llama.cpp`](https://github.com/ggml-org/llama.cpp), specifically its prebuilt `llama-server` container images published at `ghcr.io/ggml-org/llama.cpp`.

Every merged commit gets a monotonic build number `bNNNN` and a GitHub **pre-release** of that name — dozens a day. Upstream also cuts **stable releases**, tagged `vX.Y.Z`, every week or two; each one is the same commit as one of the builds. This package tracks stable releases only. It pins the release's image tag, and takes its version from the build number of the commit the release points at. Each server image is published in four variants:

| Variant   | Image tag                                         | Arches       |
| --------- | ------------------------------------------------- | ------------ |
| `generic` | `ghcr.io/ggml-org/llama.cpp:server-vX.Y.Z`        | amd64, arm64 |
| `nvidia`  | `ghcr.io/ggml-org/llama.cpp:server-cuda-vX.Y.Z`   | amd64, arm64 |
| `rocm`    | `ghcr.io/ggml-org/llama.cpp:server-rocm-vX.Y.Z`   | amd64        |
| `vulkan`  | `ghcr.io/ggml-org/llama.cpp:server-vulkan-vX.Y.Z` | amd64, arm64 |

All four variants are cut from the same upstream commit and bump together.

> [!NOTE]
> **From v1.0.0 the build a stable release points at gets no `server-bNNNN` images.** Upstream's release workflow publishes that commit under the release tag instead — `server-v1.1.0`, or for v1.0.0 alone the long form `server-v1.0.0-b12359-b1b770d`. Older pins such as `b12110` used build-number tags; a stable release's `server-b<build>` does not resolve.

## Determining the upstream version

**Upstream moved only when a new stable `vX.Y.Z` release resolves to a build newer than the one `startos/versions/current.ts` carries.** A newer `bNNNN` pre-release is never a reason to bump, however many have landed. Read the stable tag list rather than relying on GitHub's Latest badge:

```sh
git ls-remote --tags https://github.com/ggml-org/llama.cpp 'refs/tags/v*' \
  | awk '$2 ~ /^refs\/tags\/v[0-9]+\.[0-9]+\.[0-9]+$/ {sub("refs/tags/","",$2); print $2}' \
  | sort -Vr
```

Starting with the newest tag, confirm its release is neither a draft nor a prerelease and resolve the tag to its build:

```sh
TAG=v0.6.0 # replace with the stable tag being checked
gh release view -R ggml-org/llama.cpp "$TAG" --json tagName,isDraft,isPrerelease,body
SHA=$(gh api "repos/ggml-org/llama.cpp/commits/$TAG" --jq .sha)
BUILD=$(git ls-remote --tags https://github.com/ggml-org/llama.cpp 'refs/tags/b*' \
  | awk -v s="$SHA" '$1==s {sub("refs/tags/","",$2); print $2}')
echo "$TAG = $BUILD"
```

If `BUILD` is not greater than the build in `startos/versions/current.ts`, there is no update. Otherwise **confirm all four variants exist for the release tag** — a partial publish would break only some build targets, and a missing image is not caught at pack time; it fails CI with `failed to resolve reference ... not found`:

```sh
for variant in '' 'cuda-' 'rocm-' 'vulkan-'; do
  printf 'server-%s%s: ' "$variant" "$TAG"
  docker manifest inspect "ghcr.io/ggml-org/llama.cpp:server-${variant}${TAG}" >/dev/null 2>&1 \
    && echo OK || echo MISSING
done
```

Check that each image index includes every architecture declared for that variant, and that each image's `org.opencontainers.image.revision` label is `$SHA` — the label is how you know the tag holds the release's commit. If a variant is missing, try the next older stable tag and use the newest complete release whose build exceeds the current pin. If none does, don't bump.

> [!NOTE]
> **A raw `curl` against `ghcr.io/v2/.../manifests/<tag>` needs an `Accept` header.** These images are OCI indexes; without an `Accept` naming the index media types, GHCR answers `MANIFEST_UNKNOWN` even for tags that exist — reporting the known-good current pin as missing. If you must use `curl` rather than `docker manifest inspect`, send:
>
> ```sh
> TOKEN=$(curl -s "https://ghcr.io/token?scope=repository:ggml-org/llama.cpp:pull" | jq -r .token)
> curl -sH "Authorization: Bearer $TOKEN" \
>   -H "Accept: application/vnd.oci.image.index.v1+json,application/vnd.docker.distribution.manifest.list.v2+json" \
>   "https://ghcr.io/v2/ggml-org/llama.cpp/manifests/server-${TAG}" | jq -r '.errors[0].code // "ok"'
> ```

## Version representation

Map the build tag `bNNNN` to the version `NNNN:<revision>`, keeping the complete build counter: the containers at the `v0.6.0` commit are `b11429`, represented as `11429:0`. Keep both identifiers in the release notes. Do not continue the legacy `1.0.NNNN` mapping, and leave historical migration vertices at their original versions.

## Applying the bump

1. Update `const upstreamTag` in `startos/manifest/index.ts` to the stable release's tag (e.g. `'v1.1.0'`) — the one you confirmed all four variants and their architectures for above.
2. Set `version` in `startos/versions/current.ts` to `<build-number>:0`.
3. In the release notes, summarize changes since the actual pinned build, not features already present from the previous stable release's range. Link both the stable release (`https://github.com/ggml-org/llama.cpp/releases/tag/vX.Y.Z`) and the build comparison.
4. Confirm every Set Model preset still downloads. A HuggingFace publisher can withdraw a repo at any time, and llama-server then fails to start for anyone who picks that preset without its weights cached. Run from the repo root; every line must read `OK`:

   ```sh
   grep -o "hfRepo: '[^']*'" startos/actions/presets.ts | cut -d"'" -f2 | while IFS=: read -r repo quant; do
     json=$(curl -sf "https://huggingface.co/api/models/$repo") || { echo "UNAVAILABLE $repo"; continue; }
     printf '%s' "$json" | jq -e '.private == false and .gated == false' >/dev/null \
       || { echo "NOT PUBLIC/UNGATED $repo"; continue; }
     printf '%s' "$json" | jq -r '.siblings[].rfilename' | grep -qi -- "$quant" \
       && echo "OK $repo:$quant" || echo "NO $quant FILE $repo"
   done
   ```

   For a failing preset, point `hfRepo` at a public, ungated repo carrying the same model at the same quant, preferring the model publisher's own GGUF repo, and add the old `repo:QUANT` to the preset's `formerRepos`. Saved selections follow on their next start; no migration is needed.
