import { i18n } from './i18n'
import { sdk } from './sdk'
import { storeJson } from './fileModels/store.json'
import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import {
  cacheDir,
  entryLabel,
  listCachedModels,
  modelCacheSubpath,
  readdirSafe,
} from './modelCache'
import {
  apiPort,
  serveArgsOf,
  supersededCopies,
  launcherEnv,
  serverLauncher,
} from './utils'

const dataMountpoint = '/data'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting llama.cpp!'))

  const store = await storeJson
    .read((s) => ({ model: s?.model, settingsArgs: s?.settingsArgs }))
    .const(effects)
  const cached = await listCachedModels()
  const onDisk = await readdirSafe(cacheDir)
  for (const name of supersededCopies(store, cached)) {
    if (!onDisk.includes(name)) continue
    await rm(join(cacheDir, name), { recursive: true })
    console.info(
      i18n('Removed ${model}, which the selected preset no longer uses.', {
        model: entryLabel(name),
      }),
    )
  }
  const serveArgs = serveArgsOf(store, cached)

  const subcontainer = sdk.SubContainer.of(
    effects,
    { imageId: 'llama-cpp' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.main,
      subpath: null,
      mountpoint: dataMountpoint,
      readonly: false,
    }),
    'llama-cpp-sub',
  )

  if (!serveArgs || serveArgs.length === 0) {
    return sdk.Daemons.of(effects).addDaemon('primary', {
      subcontainer,
      exec: { command: ['sleep', 'infinity'] },
      ready: {
        display: i18n('llama.cpp API'),
        fn: async () => ({
          result: 'failure',
          message: i18n('No model selected. Run the "Set Model" action.'),
        }),
      },
      requires: [],
    })
  }

  const serverArgs = [
    ...serveArgs,
    '--host',
    '0.0.0.0',
    '--port',
    String(apiPort),
  ]
  const command: [string, ...string[]] = [
    'sh',
    '-c',
    serverLauncher,
    'llama-server',
    ...serverArgs,
  ]

  return sdk.Daemons.of(effects).addDaemon('primary', {
    subcontainer,
    exec: {
      command,
      env: {
        LLAMA_CACHE: `${dataMountpoint}/${modelCacheSubpath}`,
        HF_HOME: `${dataMountpoint}/huggingface`,
        ...launcherEnv,
        FALLBACK_MESSAGE: i18n(
          'llama.cpp cannot use this GPU, so it is running on the CPU instead.',
        ),
      },
    },
    ready: {
      display: i18n('llama.cpp API'),
      gracePeriod: 60 * 60 * 1000,
      fn: () =>
        sdk.healthCheck.runHealthScript(
          [
            'curl',
            '--fail',
            '--silent',
            '--show-error',
            '--max-time',
            '5',
            `http://127.0.0.1:${apiPort}/health`,
          ],
          subcontainer,
          {
            timeout: 10_000,
            message: () => i18n('The llama.cpp API is ready'),
            errorMessage: i18n('The llama.cpp API is not ready'),
          },
        ),
    },
    requires: [],
  })
})
