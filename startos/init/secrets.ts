import { utils } from '@start9labs/start-sdk'
import { store } from '../fileModels/store'
import { sdk } from '../sdk'

export const seedSecrets = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install' || (await store.read().once())) return
  const random = (len: number) =>
    utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len })
  await store.write(effects, {
    appKey: random(32),
    dbPassword: random(48),
    rootPassword: random(48),
  })
})
