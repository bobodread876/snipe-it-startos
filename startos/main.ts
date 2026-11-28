import { i18n } from './i18n'
import { sdk } from './sdk'
import { store } from './fileModels/store'
import { primaryUrl, uiPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  const settings = await store.read().const(effects)
  if (!settings) throw new Error('Snipe-IT settings are missing.')
  const url = await primaryUrl.bestUsable(effects).const()
  if (!url) throw new Error('Snipe-IT requires a web interface address.')
  const smtp = await sdk.getSystemSmtp(effects).const()
  const db = sdk.SubContainer.of(
    effects,
    { imageId: 'mariadb' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'database',
      subpath: null,
      mountpoint: '/var/lib/mysql',
      readonly: false,
    }),
    'database',
  )
  const app = sdk.SubContainer.of(
    effects,
    { imageId: 'snipe-it' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'uploads',
      subpath: null,
      mountpoint: '/var/lib/snipeit',
      readonly: false,
    }),
    'web',
  )

  return sdk.Daemons.of(effects)
    .addDaemon('database', {
      subcontainer: db,
      exec: {
        command: sdk.useEntrypoint(['mariadbd', '--bind-address=127.0.0.1']),
        runAsInit: true,
        env: {
          MARIADB_DATABASE: 'snipeit',
          MARIADB_USER: 'snipeit',
          MARIADB_PASSWORD: settings.dbPassword,
          MARIADB_ROOT_PASSWORD: settings.rootPassword,
        },
      },
      ready: {
        display: 'MariaDB',
        gracePeriod: 120000,
        fn: () =>
          sdk.healthCheck.runHealthScript(
            ['healthcheck.sh', '--connect', '--innodb_initialized'],
            db,
            {
              message: () => i18n('The database is ready.'),
              errorMessage: i18n('Waiting for the database.'),
            },
          ),
      },
      requires: [],
    })
    .addDaemon('web', {
      subcontainer: app,
      exec: {
        command: sdk.useEntrypoint(),
        runAsInit: true,
        env: {
          APP_ENV: 'production',
          APP_DEBUG: 'false',
          APP_URL: url,
          APP_KEY: settings.appKey,
          APP_TIMEZONE: 'UTC',
          APP_FORCE_TLS: String(url.startsWith('https:')),
          APACHE_HTTP_PORT: String(uiPort),
          DB_CONNECTION: 'mysql',
          DB_HOST: '127.0.0.1',
          DB_PORT: '3306',
          DB_DATABASE: 'snipeit',
          DB_USERNAME: 'snipeit',
          DB_PASSWORD: settings.dbPassword,
          MAIL_MAILER: smtp ? 'smtp' : 'array',
          ...(smtp && {
            MAIL_HOST: smtp.host,
            MAIL_PORT: String(smtp.port),
            MAIL_USERNAME: smtp.username || '',
            MAIL_PASSWORD: smtp.password || '',
            MAIL_ENCRYPTION:
              smtp.security === 'tls'
                ? 'ssl'
                : smtp.security === 'starttls'
                  ? 'tls'
                  : 'null',
            MAIL_FROM_ADDR: smtp.from,
            MAIL_REPLYTO_ADDR: smtp.from,
            MAIL_FROM_NAME: 'Snipe-IT',
            MAIL_REPLYTO_NAME: 'Snipe-IT',
          }),
        },
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 600000,
        fn: () =>
          sdk.healthCheck.runHealthScript(
            [
              'curl',
              '--fail',
              '--silent',
              '--max-time',
              '8',
              '--header',
              'Host: ' + url.split('/')[2],
              'http://127.0.0.1:' + uiPort + '/health',
            ],
            app,
            {
              message: () => i18n('The web interface is ready'),
              errorMessage: i18n('The web interface is not ready'),
            },
          ),
      },
      requires: ['database'],
    })
})
