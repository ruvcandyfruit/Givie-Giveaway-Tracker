import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import Button from '../ui/Button'
import { useGiveaways } from '../../context/useGiveaways'
import type { Giveaway } from '../../types/giveaway'

interface EditGiveawayModalProps {
  giveaway: Giveaway
  onClose: () => void
}

const inputClass =
  'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-givie-navy placeholder:text-givie-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue'

function splitTags(value: string): string[] {
  const tags = value
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  // ตัดชื่อซ้ำ (ไม่สนตัวพิมพ์ใหญ่เล็ก)
  return tags.filter(
    (t, i) => tags.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i,
  )
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function normalizeUrl(value: string): string {
  return value.trim().toLowerCase().replace(/\/+$/, '')
}

function EditGiveawayModal({ giveaway, onClose }: EditGiveawayModalProps) {
  const { giveaways, events, editGiveaway } = useGiveaways()
  const urlRef = useRef<HTMLInputElement>(null)

  const [postUrl, setPostUrl] = useState(giveaway.postUrl)
  const [title, setTitle] = useState(giveaway.title)
  const [description, setDescription] = useState(giveaway.description)
  const [categories, setCategories] = useState(giveaway.categories.join(', '))
  const [peopleTags, setPeopleTags] = useState(giveaway.peopleTags.join(', '))
  const [eventId, setEventId] = useState(giveaway.eventId ?? '')
  const [urlError, setUrlError] = useState<string | null>(null)

  useEffect(() => {
    urlRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKeyDown(keyEvent: KeyboardEvent) {
      if (keyEvent.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // เตือน (ไม่บล็อก) ถ้า URL ซ้ำกับรายการอื่น
  const hasDuplicate = giveaways.some(
    (g) =>
      g.id !== giveaway.id &&
      normalizeUrl(g.postUrl) === normalizeUrl(postUrl),
  )

  function handleSubmit(formEvent: FormEvent) {
    formEvent.preventDefault()

    if (!isValidUrl(postUrl.trim())) {
      setUrlError('Please enter a valid link (starting with https://).')
      urlRef.current?.focus()
      return
    }

    editGiveaway(giveaway.id, {
      postUrl,
      title,
      description,
      categories: splitTags(categories),
      peopleTags: splitTags(peopleTags),
      eventId: eventId || null,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-givie-navy/40 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-giveaway-title"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="edit-giveaway-title"
            className="text-xl font-bold text-givie-navy"
          >
            Edit Giveaway ♡
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-givie-muted transition-colors hover:bg-givie-light-blue/60 focus-visible:outline-2 focus-visible:outline-givie-blue"
            aria-label="Close Edit Giveaway"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="edit-url"
            className="text-sm font-medium text-givie-navy"
          >
            Post link
          </label>
          <input
            ref={urlRef}
            id="edit-url"
            type="url"
            inputMode="url"
            value={postUrl}
            onChange={(e) => {
              setPostUrl(e.target.value)
              if (urlError) setUrlError(null)
            }}
            aria-invalid={urlError !== null}
            aria-describedby={urlError ? 'edit-url-error' : undefined}
            className={`${inputClass} ${
              urlError ? 'border-givie-navy' : 'border-givie-light-blue'
            }`}
          />
          {urlError && (
            <p
              id="edit-url-error"
              role="alert"
              className="mt-2 text-xs font-medium text-givie-navy"
            >
              ⚠️ {urlError}
            </p>
          )}
          {!urlError && hasDuplicate && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-givie-navy">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              Another giveaway already uses this link. You can still save.
            </p>
          )}

          <label
            htmlFor="edit-title"
            className="mt-4 block text-sm font-medium text-givie-navy"
          >
            Title{' '}
            <span className="font-normal text-givie-muted">(optional)</span>
          </label>
          <input
            id="edit-title"
            type="text"
            autoComplete="off"
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${inputClass} border-givie-light-blue`}
          />

          <label
            htmlFor="edit-description"
            className="mt-4 block text-sm font-medium text-givie-navy"
          >
            Description{' '}
            <span className="font-normal text-givie-muted">(optional)</span>
          </label>
          <textarea
            id="edit-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} border-givie-light-blue`}
          />

          <label
            htmlFor="edit-event"
            className="mt-4 block text-sm font-medium text-givie-navy"
          >
            Event
          </label>
          <select
            id="edit-event"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className={`${inputClass} border-givie-light-blue`}
          >
            <option value="">No event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-givie-muted">
            Picking an event moves an Inbox item to To Collect. Removing it
            moves it back to Inbox. Collected items stay Collected.
          </p>

          <label
            htmlFor="edit-categories"
            className="mt-4 block text-sm font-medium text-givie-navy"
          >
            Categories
          </label>
          <input
            id="edit-categories"
            type="text"
            autoComplete="off"
            placeholder="Photocard, Sticker"
            value={categories}
            onChange={(e) => setCategories(e.target.value)}
            className={`${inputClass} border-givie-light-blue`}
          />

          <label
            htmlFor="edit-people"
            className="mt-4 block text-sm font-medium text-givie-navy"
          >
            People
          </label>
          <input
            id="edit-people"
            type="text"
            autoComplete="off"
            placeholder="Artist A, Artist B"
            value={peopleTags}
            onChange={(e) => setPeopleTags(e.target.value)}
            className={`${inputClass} border-givie-light-blue`}
          />
          <p className="mt-2 text-xs text-givie-muted">
            Separate categories and people with commas.
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default EditGiveawayModal