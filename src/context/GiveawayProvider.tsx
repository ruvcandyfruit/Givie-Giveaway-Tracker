import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { GiveawayContext } from './GiveawayContext'
import UndoToast from '../components/ui/UndoToast'
import { mockGiveaways } from '../data/mockGiveaways'
import type { Giveaway } from '../types/giveaway'

interface UndoTarget {
  id: string
  title: string
}

function GiveawayProvider({ children }: { children: ReactNode }) {
  const [giveaways, setGiveaways] = useState<Giveaway[]>(mockGiveaways)
  const [undoTarget, setUndoTarget] = useState<UndoTarget | null>(null)

  // ปิด toast อัตโนมัติหลัง 5 วินาที
  useEffect(() => {
    if (!undoTarget) return

    const timer = window.setTimeout(() => setUndoTarget(null), 5000)
    return () => window.clearTimeout(timer)
  }, [undoTarget])

  function toggleFavorite(id: string) {
    setGiveaways((current) =>
      current.map((g) =>
        g.id === id ? { ...g, isFavorite: !g.isFavorite } : g,
      ),
    )
  }

  function markCollected(id: string) {
    const target = giveaways.find((g) => g.id === id)
    if (!target || target.status === 'collected') return

    setGiveaways((current) =>
      current.map((g) => {
        if (g.id !== id || g.status === 'collected') return g

        return {
          ...g,
          status: 'collected',
          statusBeforeCollected: g.status, // จำไว้ใช้ Undo
          updatedAt: new Date().toISOString(),
        }
      }),
    )

    setUndoTarget({ id, title: target.title })
  }

  function restoreFromCollected(id: string) {
    setGiveaways((current) =>
      current.map((g) => {
        if (g.id !== id || g.status !== 'collected') return g

        // ถ้าไม่มีสถานะเดิม ให้เดาจาก eventDate
        const restored =
          g.statusBeforeCollected ?? (g.eventDate ? 'to-collect' : 'inbox')

        return {
          ...g,
          status: restored,
          statusBeforeCollected: undefined,
          updatedAt: new Date().toISOString(),
        }
      }),
    )

    setUndoTarget(null)
  }

  return (
    <GiveawayContext.Provider
      value={{ giveaways, toggleFavorite, markCollected, restoreFromCollected }}
    >
      {children}

      {undoTarget && (
        <UndoToast
          message={`Moved "${undoTarget.title}" to Collected`}
          onUndo={() => restoreFromCollected(undoTarget.id)}
        />
      )}
    </GiveawayContext.Provider>
  )
}

export default GiveawayProvider