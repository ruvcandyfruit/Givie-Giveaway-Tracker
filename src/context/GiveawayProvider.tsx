import { useEffect, useRef, useState } from 'react'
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
import { supabase } from '../lib/supabase'
import {
  toEvent,
  toEventRow,
  toGiveaway,
  toGiveawayRow,
} from '../lib/supabaseMappers'
import type { EventRow, GiveawayRow } from '../lib/supabaseMappers'
import type { GiveawayEvent } from '../types/event'
import type { Giveaway } from '../types/giveaway'
import { getDisplayStatus } from '../utils/giveawayStatus'
import { makeTitleFromUrl } from '../utils/url'
import DeleteGiveawayModal from '../components/giveaway/DeleteGiveawayModal'

type UndoTarget =
  | { kind: 'collected'; id: string; title: string }
  | { kind: 'deleted'; giveaway: Giveaway }

type WriteResult = { error: { message: string } | null }

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}

async function fetchAll() {
  const [g, e] = await Promise.all([
    supabase.from('giveaways').select('*').order('created_at', { ascending: false }),
    supabase.from('events').select('*').order('start_date', { ascending: true }),
  ])

  if (g.error) throw new Error(g.error.message)
  if (e.error) throw new Error(e.error.message)

  return {
    giveaways: ((g.data ?? []) as GiveawayRow[]).map(toGiveaway),
    events: ((e.data ?? []) as EventRow[]).map(toEvent),
  }
}

function GiveawayProvider({ children }: { children: ReactNode }) {
  const [giveaways, setGiveaways] = useState<Giveaway[]>([])
  const [events, setEvents] = useState<GiveawayEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [undoTarget, setUndoTarget] = useState<UndoTarget | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const deletingGiveaway = giveaways.find((g) => g.id === deletingId) ?? null

  // คิวเขียนข้อมูล: ทำทีละคำสั่งตามลำดับ (เช่น สร้าง Event ก่อนแล้วค่อยสร้าง Giveaway ที่อ้างถึง)
  const writeQueue = useRef<Promise<void>>(Promise.resolve())

  const editingGiveaway = giveaways.find((g) => g.id === editingId) ?? null

  // โหลดข้อมูลครั้งแรก
  useEffect(() => {
    let cancelled = false

    fetchAll()
      .then((data) => {
        if (cancelled) return
        setGiveaways(data.giveaways)
        setEvents(data.events)
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(messageOf(error))
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // ปิด toast อัตโนมัติหลัง 5 วินาที
  useEffect(() => {
    if (!undoTarget) return

    const delay = undoTarget.kind === 'deleted' ? 8000 : 5000
    const timer = window.setTimeout(() => setUndoTarget(null), delay)
    return () => window.clearTimeout(timer)
  }, [undoTarget])

  /** ดึงข้อมูลจริงจากฐานข้อมูลมาแทนที่ state */
  async function resync() {
    try {
      const data = await fetchAll()
      setGiveaways(data.giveaways)
      setEvents(data.events)
    } catch (error) {
      setSyncError(messageOf(error))
    }
  }

  /** ส่งคำสั่งเขียนเข้าคิว ถ้าพลาดให้แจ้งและโหลดข้อมูลจริงกลับมา */
  function save(operation: () => PromiseLike<WriteResult>) {
    writeQueue.current = writeQueue.current.then(async () => {
      try {
        const { error } = await operation()
        if (error) throw new Error(error.message)
      } catch (error) {
        setSyncError(messageOf(error))
        await resync()
      }
    })
  }

  /** แก้ Giveaway หนึ่งรายการ: อัปเดต UI ทันที แล้วบันทึกทั้งแถว */
  function changeGiveaway(id: string, change: (g: Giveaway) => Giveaway) {
    const current = giveaways.find((g) => g.id === id)
    if (!current) return

    const next = change(current)

    setGiveaways((list) => list.map((g) => (g.id === id ? next : g)))
    save(() =>
      supabase.from('giveaways').update(toGiveawayRow(next)).eq('id', id),
    )
  }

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
    save(() => supabase.from('events').insert(toEventRow(newEvent)))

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
    save(() =>
      supabase
        .from('events')
        .update({ ...toEventRow(updated), updated_at: new Date().toISOString() })
        .eq('id', id),
    )

    return updated
  }

  function deleteEvent(id: string, mode: DeleteEventMode) {
    const now = new Date().toISOString()

    if (mode === 'delete-giveaways') {
      setGiveaways((current) => current.filter((g) => g.eventId !== id))
      save(() => supabase.from('giveaways').delete().eq('event_id', id))
    } else {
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
      save(() =>
        supabase
          .from('giveaways')
          .update({
            event_id: null,
            status: 'collected',
            status_before_collected: null,
            updated_at: now,
          })
          .eq('event_id', id),
      )
    }

    setEvents((current) => current.filter((e) => e.id !== id))
    save(() => supabase.from('events').delete().eq('id', id))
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
      categories: options.categories ?? [],
      peopleTags: options.peopleTags ?? [],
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
    save(() => supabase.from('giveaways').insert(toGiveawayRow(newGiveaway)))

    return newGiveaway
  }

  function updateGiveaway(id: string, patch: GiveawayPatch) {
    changeGiveaway(id, (g) => ({
      ...g,
      ...patch,
      updatedAt: new Date().toISOString(),
    }))
  }

  function editGiveaway(id: string, input: GiveawayEditInput) {
    const eventId = getEvent(input.eventId)?.id ?? null
    const url = input.postUrl.trim()

    changeGiveaway(id, (g) => {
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
    })

    setEditingId(null)
  }

  function startDeleting(id: string) {
    setEditingId(null)
    setDeletingId(id)
  }

  function deleteGiveaway(id: string) {
    const target = giveaways.find((g) => g.id === id)
    if (!target) return

    setGiveaways((list) => list.filter((g) => g.id !== id))
    save(() => supabase.from('giveaways').delete().eq('id', id))

    setDeletingId(null)
    setUndoTarget({ kind: 'deleted', giveaway: target })
  }

  /** Undo การลบ: ใส่แถวเดิม (id เดิม) กลับเข้าไป */
  function undoDelete(giveaway: Giveaway) {
    setGiveaways((list) =>
      list.some((g) => g.id === giveaway.id)
        ? list
        : [...list, giveaway].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
          ),
    )
    save(() => supabase.from('giveaways').insert(toGiveawayRow(giveaway)))

    setUndoTarget(null)
  }

  function toggleFavorite(id: string) {
    changeGiveaway(id, (g) => ({
      ...g,
      isFavorite: !g.isFavorite,
      updatedAt: new Date().toISOString(),
    }))
  }

  function markCollected(id: string) {
    const target = giveaways.find((g) => g.id === id)
    if (!target || target.status === 'collected') return

    changeGiveaway(id, (g) =>
      g.status === 'collected'
        ? g
        : {
            ...g,
            status: 'collected',
            statusBeforeCollected: g.status, // จำไว้ใช้ Undo
            updatedAt: new Date().toISOString(),
          },
    )

    setUndoTarget({ kind: 'collected', id, title: target.title })  }

  function restoreFromCollected(id: string) {
    changeGiveaway(id, (g) => {
      if (g.status !== 'collected') return g

      // ถ้าไม่มีสถานะเดิม ให้เดาจาก eventId
      const restored =
        g.statusBeforeCollected ?? (g.eventId ? 'to-collect' : 'inbox')

      return {
        ...g,
        status: restored,
        statusBeforeCollected: undefined,
        updatedAt: new Date().toISOString(),
      }
    })

    setUndoTarget(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-givie-muted">
        Loading your giveaways…
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm font-semibold text-givie-navy">
          We couldn’t load your giveaways
        </p>
        <p className="text-xs text-givie-muted">{loadError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-givie-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-givie-navy"
        >
          Try again
        </button>
      </div>
    )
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
        deleteGiveaway,
        startDeleting,
      }}
    >
      {children}

      {undoTarget &&
        (undoTarget.kind === 'collected' ? (
          <UndoToast
            message={`Moved "${undoTarget.title}" to Collected`}
            onUndo={() => restoreFromCollected(undoTarget.id)}
          />
        ) : (
          <UndoToast
            message={`Deleted "${undoTarget.giveaway.title}"`}
            onUndo={() => undoDelete(undoTarget.giveaway)}
          />
        ))}

      {editingGiveaway && (
        <EditGiveawayModal
          key={editingGiveaway.id}
          giveaway={editingGiveaway}
          onClose={() => setEditingId(null)}
        />
      )}

      {deletingGiveaway && (
        <DeleteGiveawayModal
          key={deletingGiveaway.id}
          giveaway={deletingGiveaway}
          onConfirm={() => deleteGiveaway(deletingGiveaway.id)}
          onClose={() => setDeletingId(null)}
        />
      )}

      {syncError && (
        <div
          role="alert"
          className="fixed inset-x-4 top-4 z-[80] mx-auto flex max-w-md items-start justify-between gap-3 rounded-2xl bg-givie-navy px-4 py-3 text-sm text-white shadow-lg"
        >
          <span>
            Couldn’t save your last change, so your data was reloaded.
            <span className="mt-1 block text-xs text-white/70">{syncError}</span>
          </span>
          <button
            type="button"
            onClick={() => setSyncError(null)}
            className="shrink-0 rounded-lg bg-white/15 px-3 py-1.5 font-semibold transition-colors hover:bg-white/25"
          >
            OK
          </button>
        </div>
      )}
    </GiveawayContext.Provider>
  )
}

export default GiveawayProvider