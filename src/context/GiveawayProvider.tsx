import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { GiveawayContext } from './GiveawayContext'
import type {
  AddGiveawayOptions,
  DeleteEventMode,
  EventInput,
  GiveawayEditInput,
  GiveawayPatch,
} from './GiveawayContext'
import EditGiveawayModal from '../components/giveaway/EditGiveawayModal'
import UndoToast from '../components/ui/UndoToast'
import { mockEvents } from '../data/mockEvents'
import { mockGiveaways } from '../data/mockGiveaways'
import type { GiveawayEvent } from '../types/event'
import type { Giveaway } from '../types/giveaway'
import { getDisplayStatus } from '../utils/giveawayStatus'
import { makeTitleFromUrl } from '../utils/url'

interface UndoTarget {
  id: string
  title: string
}

function GiveawayProvider({ children }: { children: ReactNode }) {
  const [giveaways, setGiveaways] = useState<Giveaway[]>(mockGiveaways)
  const [events, setEvents] = useState<GiveawayEvent[]>(mockEvents)
  const [undoTarget, setUndoTarget] = useState<UndoTarget | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingGiveaway = giveaways.find((g) => g.id === editingId) ?? null

  // ปิด toast อัตโนมัติหลัง 5 วินาที
  useEffect(() => {
    if (!undoTarget) return

    const timer = window.setTimeout(() => setUndoTarget(null), 5000)
    return () => window.clearTimeout(timer)
  }, [undoTarget])

  function getEvent(id: string | null): GiveawayEvent | null {
    if (!id) return null
    return events.find((e) => e.id === id) ?? null
  }

  function getStatus(giveaway: Giveaway) {
    return getDisplayStatus(giveaway, getEvent(giveaway.eventId))
  }

  function addEvent(input: EventInput): GiveawayEvent {
    const newEvent: GiveawayEvent = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      location: input.location.trim() || null,
      startDate: input.startDate,
      endDate: input.endDate,
    }

    setEvents((current) => [...current, newEvent])

    return newEvent
  }

  function updateEvent(id: string, input: EventInput): GiveawayEvent | null {
    const existing = getEvent(id)
    if (!existing) return null

    const updated: GiveawayEvent = {
      ...existing,
      name: input.name.trim(),
      location: input.location.trim() || null,
      startDate: input.startDate,
      endDate: input.endDate,
    }

    setEvents((current) => current.map((e) => (e.id === id ? updated : e)))

    return updated
  }

  function deleteEvent(id: string, mode: DeleteEventMode) {
    if (mode === 'delete-giveaways') {
      setGiveaways((current) => current.filter((g) => g.eventId !== id))
    } else {
      const now = new Date().toISOString()

      // เก็บไว้ในคลัง: ถอด Event ออก แล้วเปลี่ยนเป็น Collected (ข้อมูลอื่นคงเดิม)
      setGiveaways((current) =>
        current.map((g) =>
          g.eventId === id
            ? {
                ...g,
                eventId: null,
                status: 'collected',
                statusBeforeCollected: undefined,
                updatedAt: now,
              }
            : g,
        ),
      )
    }

    setEvents((current) => current.filter((e) => e.id !== id))
  }

  function addGiveaway(
    postUrl: string,
    options: AddGiveawayOptions = {},
  ): Giveaway {
    const now = new Date().toISOString()

    // ใช้เฉพาะ eventId ที่มีอยู่จริง
    const eventId = getEvent(options.eventId ?? null)?.id ?? null

    const newGiveaway: Giveaway = {
      id: crypto.randomUUID(),
      postUrl,
      title: options.title?.trim() || makeTitleFromUrl(postUrl),
      description: '',
      categories: [],
      peopleTags: [],
      eventId,
      imageUrl: null,
      // มี Event = รอรับของ, ไม่มี Event = พักไว้ใน Inbox
      status: eventId ? 'to-collect' : 'inbox',
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
    }

    // ใหม่สุดอยู่บนสุด
    setGiveaways((current) => [newGiveaway, ...current])

    return newGiveaway
  }

  function updateGiveaway(id: string, patch: GiveawayPatch) {
    setGiveaways((current) =>
      current.map((g) =>
        g.id === id
          ? { ...g, ...patch, updatedAt: new Date().toISOString() }
          : g,
      ),
    )
  }

  function editGiveaway(id: string, input: GiveawayEditInput) {
    const eventId = getEvent(input.eventId)?.id ?? null
    const url = input.postUrl.trim()

    setGiveaways((current) =>
      current.map((g) => {
        if (g.id !== id) return g

        const next: Giveaway = {
          ...g,
          postUrl: url,
          // Title ไม่บังคับ: ว่าง = สร้างชื่ออัตโนมัติ
          title: input.title.trim() || makeTitleFromUrl(url),
          description: input.description.trim(),
          categories: input.categories,
          peopleTags: input.peopleTags,
          eventId,
          updatedAt: new Date().toISOString(),
        }

        if (g.status === 'collected') {
          // คงเป็น Collected แต่ให้ Undo กลับไปสถานะที่ตรงกับ Event ใหม่
          next.statusBeforeCollected = eventId ? 'to-collect' : 'inbox'
        } else {
          next.status = eventId ? 'to-collect' : 'inbox'
        }

        return next
      }),
    )

    setEditingId(null)
  }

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

        // ถ้าไม่มีสถานะเดิม ให้เดาจาก eventId
        const restored =
          g.statusBeforeCollected ?? (g.eventId ? 'to-collect' : 'inbox')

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
      value={{
        giveaways,
        events,
        getEvent,
        getStatus,
        addEvent,
        updateEvent,
        deleteEvent,
        addGiveaway,
        updateGiveaway,
        editGiveaway,
        startEditing: setEditingId,
        toggleFavorite,
        markCollected,
        restoreFromCollected,
      }}
    >
      {children}

      {undoTarget && (
        <UndoToast
          message={`Moved "${undoTarget.title}" to Collected`}
          onUndo={() => restoreFromCollected(undoTarget.id)}
        />
      )}

      {editingGiveaway && (
        <EditGiveawayModal
          key={editingGiveaway.id}
          giveaway={editingGiveaway}
          onClose={() => setEditingId(null)}
        />
      )}
    </GiveawayContext.Provider>
  )
}

export default GiveawayProvider