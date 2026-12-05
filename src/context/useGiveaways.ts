import { useContext } from 'react'
import { GiveawayContext } from './GiveawayContext'

export function useGiveaways() {
  const context = useContext(GiveawayContext)

  if (!context) {
    throw new Error('useGiveaways must be used inside <GiveawayProvider>')
  }

  return context
}