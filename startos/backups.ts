import { modelCacheSubpath } from './modelCache'
import { sdk } from './sdk'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes()
    .addVolume('main', {
      options: { delete: true, exclude: [`/${modelCacheSubpath}/`] },
    })
    .addVolume('public'),
)
