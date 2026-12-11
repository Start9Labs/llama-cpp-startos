import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '12977:1',
  releaseNotes: {
    en_US:
      'Fixes false API health check failures. Stopping llama.cpp no longer waits for the check to finish. Updating a backup removes any model cache it still contains.',
    es_ES:
      'Corrige falsos fallos de la comprobación de estado de la API. Al detener llama.cpp, ya no se espera a que termine la comprobación. Al actualizar una copia de seguridad, se elimina de ella la caché de modelos que aún contenga.',
    de_DE:
      'Behebt fälschlich gemeldete Fehler bei der API-Prüfung. Beim Stoppen von llama.cpp wird nicht mehr auf das Ende der Prüfung gewartet. Beim Aktualisieren eines Backups wird der darin verbliebene Modellcache entfernt.',
    pl_PL:
      'Usuwa fałszywe błędy kontroli stanu API. Zatrzymanie llama.cpp nie czeka już na zakończenie kontroli. Aktualizacja kopii zapasowej usuwa z niej pozostałą pamięć podręczną modeli.',
    fr_FR:
      'Corrige les faux échecs de la vérification de l’état de l’API. L’arrêt de llama.cpp n’attend plus la fin de cette vérification. La mise à jour d’une sauvegarde en supprime le cache de modèles restant.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
