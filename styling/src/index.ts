import type { ExtensionContributions } from '@nesso-how/plugin'
import { Styling } from './Shapes'
export const create = (): ExtensionContributions => ({
  panels: [{ id: 'shapes', component: Styling }],
})
