import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'snipe-it',
  title: 'Snipe-IT',
  license: 'AGPL-3.0',
  packageRepo: 'https://github.com/bobodread876/snipe-it-startos',
  upstreamRepo: 'https://github.com/grokability/snipe-it',
  marketingUrl: 'https://snipeitapp.com',
  donationUrl: null,
  description: { short, long },
  volumes: ['main', 'uploads', 'database'],
  images: {
    'snipe-it': {
      source: {
        dockerTag:
          'snipe/snipe-it:v8.8.4@sha256:8fb651d27d075441b6201a06d0b44bfb30d48e9149b64d1ebd92ab8c5159b4bb',
      },
      arch: ['x86_64', 'aarch64'],
    },
    mariadb: {
      source: {
        dockerTag:
          'mariadb:13.0.2@sha256:54f493ea0d60b621a5bff84e5b20100f8b86b6efa6b79158e04756c5194a5e4d',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
