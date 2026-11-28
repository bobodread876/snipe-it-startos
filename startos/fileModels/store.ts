import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const store = FileHelper.json(
  { base: sdk.volumes.main, subpath: './settings.json' },
  z.object({
    appKey: z.string().length(32),
    dbPassword: z.string().min(32),
    rootPassword: z.string().min(32),
    primaryUrl: z.string().optional(),
  }),
)
