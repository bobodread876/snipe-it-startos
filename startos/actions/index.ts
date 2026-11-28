import { sdk } from '../sdk'

import { primaryUrl } from '../utils'

export const actions = sdk.Actions.of().addAction(primaryUrl.action)
