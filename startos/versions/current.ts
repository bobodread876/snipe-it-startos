import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '8.8.6:0',
  releaseNotes: {
    en_US:
      'Fixes unexpected 401 errors on requests using valid personal access tokens.',
    es_ES:
      'Corrige errores 401 en solicitudes con tokens de acceso personal válidos.',
    de_DE:
      'Behebt unerwartete 401-Fehler bei Anfragen mit gültigen persönlichen Zugriffstokens.',
    pl_PL:
      'Usuwa błędy 401 w żądaniach z prawidłowymi osobistymi tokenami dostępu.',
    fr_FR:
      'Corrige les erreurs 401 sur les requêtes avec un jeton personnel valide.',
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
