export const DEFAULT_LANG = 'en_US'

const dict = {
  'Web Interface': 0,
  'The web interface is ready': 1,
  'The web interface is not ready': 2,
  'Set Primary URL': 3,
  'Choose the address used in asset links and email.': 4,
  'Manage assets and checkouts.': 5,
  'The database is ready.': 6,
  'Waiting for the database.': 7,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
