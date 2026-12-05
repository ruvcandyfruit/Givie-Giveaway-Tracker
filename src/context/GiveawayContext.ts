import { createContext } from 'react'
import type { Giveaway } from '../types/giveaway'

export interface GiveawayContextValue {
  giveaways: Giveaway[]
  toggleFavorite: (id: string) => void
  markCollected: (id: string) => void
  restoreFromCollected: (id: string) => void
}

export const GiveawayContext = createContext<GiveawayContextValue | null>(null)