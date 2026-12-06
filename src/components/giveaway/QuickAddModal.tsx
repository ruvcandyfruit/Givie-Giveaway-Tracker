import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { CheckCircle2, Copy, Info, X } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import TagInput from '../ui/TagInput'
import { useGiveaways } from '../../context/useGiveaways'
import type { Giveaway } from '../../types/giveaway'
import { fetchLatestPostInfo } from '../../utils/fetchPostInfo'
import type { FetchedPostInfo } from '../../utils/fetchPostInfo'
import { formatEventDate, formatEventRange } from '../../utils/date'
import { getDisplayStatus, statusLabels } from '../../utils/giveawayStatus'
import {
  DEFAULT_CATEGORIES,
  addTags,
  countTags,
  mergeTagNames,
} from '../../utils/tags'
import { checkPostUrl } from '../../utils/url'

interface QuickAddModalProps {
  onClose: () => void
}

/** 'close' = กด Save ธรรมดา, 'another' = กด Save & Add Another */
type Intent = 'close' | 'another'

/** ข้อมูลที่ผู้ใช้กรอกไว้ ระหว่างรอตัดสินใจเรื่อง URL ซ้ำ */
interface Pending {
  url: string
  title: string
  eventId: string | null
  categories: string[]
  peopleTags: string[]
  intent: Intent
}

type Step =
  | { name: 'form' }
  | { name: 'duplicate'; existing: Giveaway; pending: Pending }
  | { name: 'update'; existing: Giveaway; pending: Pending }
  | { name: 'done'; heading: string; detail: string }

/** บอกว่ารายการใหม่ไปอยู่ที่ไหน ใช้ในข้อความแจ้งผล */
function placeLabel(created: Giveaway): string {
  return created.status === 'inbox' ? 'your Inbox' : 'To Collect'
}

function QuickAddModal({ onClose }: QuickAddModalProps) {
  const { giveaways, events, addGiveaway, updateGiveaway } = useGiveaways()
  const inputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>({ name: 'form' })
  const [urlInput, setUrlInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  // '' = ยังไม่เลือก Event  (จำค่านี้ไว้ระหว่าง Save & Add Another)
  const [eventId, setEventId] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [categoryDraft, setCategoryDraft] = useState('')
  const [peopleTags, setPeopleTags] = useState<string[]>([])
  const [peopleDraft, setPeopleDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [savedCount, setSavedCount] = useState(0)

  // Event ล่าสุดอยู่บนสุดของ dropdown
  const sortedEvents = [...events].sort((a, b) =>
    b.startDate.localeCompare(a.startDate),
  )

  // คำแนะนำ Tag: Category เริ่มต้น + ที่เคยใช้, People ที่เคยใช้
  const categorySuggestions = mergeTagNames([
    ...DEFAULT_CATEGORIES,
    ...countTags(giveaways, (g) => g.categories).map((t) => t.name),
  ])
  const peopleSuggestions = countTags(giveaways, (g) => g.peopleTags).map(
    (t) => t.name,
  )

  // โฟกัสช่อง URL ทุกครั้งที่กลับมาหน้าฟอร์ม
  useEffect(() => {
    if (step.name === 'form') inputRef.current?.focus()
  }, [step.name])

  /**
   * เคลียร์เฉพาะข้อมูลของโพสต์ (ตามสเปก: ไม่จำ URL/รูป/Category/People ของโพสต์ก่อนหน้า)
   * ไม่แตะ eventId เพราะต้องจำ Event ล่าสุดไว้
   */
  function resetFields() {
    setUrlInput('')
    setTitleInput('')
    setCategories([])
    setCategoryDraft('')
    setPeopleTags([])
    setPeopleDraft('')
    setError(null)
  }

  /** กลับไปหน้าฟอร์มแบบสะอาด */
  function goToFreshForm() {
    resetFields()
    setNotice(null)
    setStep({ name: 'form' })
  }

  /**
   * จบการทำงานหนึ่งรอบ
   * - another: กลับฟอร์ม พร้อมข้อความแจ้งสำเร็จ
   * - close: ไปหน้าสำเร็จ
   * isNew = เป็นการเพิ่มรายการใหม่ (นับรวมในตัวนับ) ส่วนการอัปเดตไม่นับ
   */
  function complete(
    intent: Intent,
    heading: string,
    detail: string,
    isNew: boolean,
  ) {
    let count = savedCount
    if (isNew) {
      count += 1
      setSavedCount(count)
    }

    if (intent === 'another') {
      resetFields()
      setNotice(
        isNew
          ? `Saved "${detail}" · ${count} added this session`
          : `${heading} ${detail}`,
      )
      setStep({ name: 'form' })
      inputRef.current?.focus()
    } else {
      setStep({ name: 'done', heading, detail })
    }
  }

  /** ผู้ใช้เลือกไม่ทำต่อ (Don't add / Keep as is / Close) */
  function dismiss(intent: Intent) {
    if (intent === 'another') {
      goToFreshForm()
    } else {
      onClose()
    }
  }

  function save(intent: Intent) {
    const result = checkPostUrl(urlInput)

    if (!result.ok) {
      setError(result.error)
      inputRef.current?.focus()
      return
    }

    setError(null)

    const pending: Pending = {
      url: result.url,
      title: titleInput.trim(),
      eventId: eventId || null,
      // ข้อความที่พิมพ์ค้างไว้แต่ยังไม่ได้กด Add จะถูกรวมให้ด้วย
      categories: addTags(categories, [categoryDraft], categorySuggestions),
      peopleTags: addTags(peopleTags, [peopleDraft], peopleSuggestions),
      intent,
    }

    // เช็ก URL ซ้ำกับข้อมูลในระบบก่อน (เช็กในเครื่อง ไม่ดึงจากต้นทาง)
    const existing = giveaways.find((g) => g.postUrl === result.url)

    if (existing) {
      setStep({ name: 'duplicate', existing, pending })
      return
    }

    const created = addGiveaway(pending.url, {
      title: pending.title,
      eventId: pending.eventId,
      categories: pending.categories,
      peopleTags: pending.peopleTags,
    })
    complete(intent, `Saved to ${placeLabel(created)}!`, created.title, true)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // กด Enter ในช่องใดก็ได้ = Save ธรรมดา
    save('close')
  }

  function handleAddAnyway(pending: Pending) {
    const created = addGiveaway(pending.url, {
      title: pending.title,
      eventId: pending.eventId,
      categories: pending.categories,
      peopleTags: pending.peopleTags,
    })
    complete(
      pending.intent,
      `Added as a new item in ${placeLabel(created)}`,
      created.title,
      true,
    )
  }

  function handleApplyUpdate(
    existing: Giveaway,
    info: FetchedPostInfo,
    intent: Intent,
  ) {
    updateGiveaway(existing.id, { imageUrl: info.imageUrl })
    complete(
      intent,
      'Updated!',
      `${existing.title} · your tags and status were kept`,
      false,
    )
  }

  // ---------- หน้าสำเร็จ (กรณีกด Save ธรรมดา) ----------
  if (step.name === 'done') {
    return (
      <ModalShell onClose={onClose}>
        <div className="rounded-2xl bg-givie-mint/70 p-6 text-center">
          <CheckCircle2 size={34} className="mx-auto text-givie-blue" />
          <p className="mt-3 text-sm font-semibold text-givie-navy">
            {step.heading}
          </p>
          <p className="mt-1 truncate text-xs text-givie-muted">{step.detail}</p>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={goToFreshForm}>
            Add another
          </Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </ModalShell>
    )
  }

  // ---------- หน้า URL ซ้ำ ----------
  if (step.name === 'duplicate') {
    const { existing, pending } = step
    const displayStatus = getDisplayStatus(
      existing,
      events.find((e) => e.id === existing.eventId) ?? null,
    )

    return (
      <ModalShell onClose={onClose}>
        <div className="flex items-start gap-3">
          <Copy size={22} className="mt-0.5 shrink-0 text-givie-blue" />
          <div>
            <p className="text-sm font-semibold text-givie-navy">
              You've saved this link before
            </p>
            <p className="mt-1 text-xs text-givie-muted">
              What would you like to do? Nothing changes until you choose.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-givie-lilac/60 p-4">
          <p className="truncate text-sm font-semibold text-givie-navy">
            {existing.title}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant={displayStatus}>{statusLabels[displayStatus]}</Badge>
            <span className="text-xs text-givie-muted">
              Saved on {formatEventDate(existing.createdAt.slice(0, 10))}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <Button onClick={() => setStep({ name: 'update', existing, pending })}>
            Update the existing one
          </Button>
          <Button variant="secondary" onClick={() => handleAddAnyway(pending)}>
            Add as a new item anyway
          </Button>
          <Button variant="ghost" onClick={() => dismiss(pending.intent)}>
            Don't add
          </Button>
        </div>
      </ModalShell>
    )
  }

  // ---------- หน้าอัปเดตรายการเดิม ----------
  if (step.name === 'update') {
    const { existing, pending } = step

    return (
      <ModalShell onClose={onClose}>
        <UpdatePreview
          existing={existing}
          onApply={(info) => handleApplyUpdate(existing, info, pending.intent)}
          onBack={() => setStep({ name: 'duplicate', existing, pending })}
          onClose={() => dismiss(pending.intent)}
        />
      </ModalShell>
    )
  }

  // ---------- หน้าฟอร์ม ----------
  const tagCount = categories.length + peopleTags.length

  return (
    <ModalShell onClose={onClose}>
      {notice && (
        <p
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl bg-givie-mint/70 px-3 py-2 text-xs font-medium text-givie-navy"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-givie-blue" />
          <span className="min-w-0 break-words">{notice}</span>
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <label
          htmlFor="quick-add-url"
          className="text-sm font-medium text-givie-navy"
        >
          Post link
        </label>

        <input
          ref={inputRef}
          id="quick-add-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="Paste the giveaway link here"
          value={urlInput}
          onChange={(event) => {
            setUrlInput(event.target.value)
            if (error) setError(null)
            if (notice) setNotice(null)
          }}
          aria-invalid={error !== null}
          aria-describedby={error ? 'quick-add-error' : undefined}
          className={`mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-givie-navy placeholder:text-givie-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue ${
            error ? 'border-givie-navy' : 'border-givie-light-blue'
          }`}
        />

        {error && (
          <p
            id="quick-add-error"
            role="alert"
            className="mt-2 text-xs font-medium text-givie-navy"
          >
            ⚠️ {error}
          </p>
        )}

        <label
          htmlFor="quick-add-event"
          className="mt-4 block text-sm font-medium text-givie-navy"
        >
          Event <span className="font-normal text-givie-muted">(optional)</span>
        </label>

        <select
          id="quick-add-event"
          value={eventId}
          onChange={(event) => setEventId(event.target.value)}
          className="mt-2 w-full rounded-xl border border-givie-light-blue bg-white px-4 py-3 text-sm text-givie-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
        >
          <option value="">No event yet (save to Inbox)</option>
          {sortedEvents.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.name} · {formatEventRange(ev.startDate, ev.endDate)}
            </option>
          ))}
        </select>

        <p className="mt-1.5 text-xs text-givie-muted">
          Kept when you use Save &amp; Add Another.
        </p>

        <label
          htmlFor="quick-add-name"
          className="mt-4 block text-sm font-medium text-givie-navy"
        >
          Title <span className="font-normal text-givie-muted">(optional)</span>
        </label>

        <input
          id="quick-add-name"
          type="text"
          autoComplete="off"
          maxLength={80}
          placeholder="Leave empty and we'll name it for you"
          value={titleInput}
          onChange={(event) => setTitleInput(event.target.value)}
          className="mt-2 w-full rounded-xl border border-givie-light-blue bg-white px-4 py-3 text-sm text-givie-navy placeholder:text-givie-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
        />

        {/* Tag เป็นส่วนเสริม พับเก็บไว้เพื่อให้ Quick Add ยังเร็ว */}
        <details className="mt-4 rounded-2xl bg-givie-lilac/40 p-3">
          <summary className="cursor-pointer text-sm font-medium text-givie-navy focus-visible:outline-2 focus-visible:outline-givie-blue">
            Categories &amp; people{' '}
            <span className="font-normal text-givie-muted">
              {tagCount > 0 ? `(${tagCount} added)` : '(optional)'}
            </span>
          </summary>

          <div className="mt-3 space-y-4">
            <TagInput
              id="quick-add-categories"
              label="Categories"
              value={categories}
              onChange={setCategories}
              draft={categoryDraft}
              onDraftChange={setCategoryDraft}
              suggestions={categorySuggestions}
              placeholder="Type a category, then Add"
            />

            <TagInput
              id="quick-add-people"
              label="People"
              value={peopleTags}
              onChange={setPeopleTags}
              draft={peopleDraft}
              onDraftChange={setPeopleDraft}
              suggestions={peopleSuggestions}
              placeholder="Type a name or ship name, then Add"
            />

            <p className="text-xs text-givie-muted">
              Cleared after each save, so one post’s tags never carry over to
              the next.
            </p>
          </div>
        </details>

        <p className="mt-3 text-xs text-givie-muted">
          No need to fill anything else. You can organize it later.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={() => save('another')}>
            Save & Add Another
          </Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </ModalShell>
  )
}

/** หน้า Preview/Diff ตอนอัปเดตรายการเดิม */
interface UpdatePreviewProps {
  existing: Giveaway
  onApply: (info: FetchedPostInfo) => void
  onBack: () => void
  onClose: () => void
}

type FetchState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready'; info: FetchedPostInfo }

function UpdatePreview({
  existing,
  onApply,
  onBack,
  onClose,
}: UpdatePreviewProps) {
  const [state, setState] = useState<FetchState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false

    fetchLatestPostInfo(existing.postUrl)
      .then((info) => {
        if (!cancelled) {
          setState(info ? { status: 'ready', info } : { status: 'failed' })
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'failed' })
      })

    return () => {
      cancelled = true
    }
  }, [existing.postUrl])

  if (state.status === 'loading') {
    return (
      <p role="status" className="py-6 text-center text-sm text-givie-muted">
        Checking the original post…
      </p>
    )
  }

  if (state.status === 'failed') {
    return (
      <>
        <div className="rounded-2xl bg-givie-butter/80 p-5">
          <div className="flex items-start gap-3">
            <Info size={20} className="mt-0.5 shrink-0 text-givie-blue" />
            <div>
              <p className="text-sm font-semibold text-givie-navy">
                Couldn't get the latest info
              </p>
              <p className="mt-1 text-xs text-givie-muted">
                We couldn't reach the original post, so your saved item stays
                exactly as it is.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Button onClick={onClose}>Close</Button>
        </div>
      </>
    )
  }

  // ready: เทียบข้อมูลเดิมกับข้อมูลใหม่ (ตอนนี้เทียบเฉพาะรูป)
  const newImage = state.info.imageUrl
  const imageChanged = newImage !== null && newImage !== existing.imageUrl

  if (!imageChanged) {
    return (
      <>
        <div className="rounded-2xl bg-givie-mint/70 p-5 text-center">
          <CheckCircle2 size={30} className="mx-auto text-givie-blue" />
          <p className="mt-2 text-sm font-semibold text-givie-navy">
            Already up to date
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </>
    )
  }

  return (
    <>
      <p className="text-sm font-semibold text-givie-navy">
        Here's what would change
      </p>

      <div className="mt-3 rounded-2xl bg-givie-lilac/60 p-4">
        <p className="text-xs font-medium text-givie-muted">Image</p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <figure>
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-white">
              {existing.imageUrl ? (
                <img
                  src={existing.imageUrl}
                  alt="Current image"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs text-givie-muted">No image</span>
              )}
            </div>
            <figcaption className="mt-1 text-center text-xs text-givie-muted">
              Current
            </figcaption>
          </figure>

          <figure>
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-white">
              <img
                src={newImage}
                alt="New image"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-1 text-center text-xs font-semibold text-givie-navy">
              New
            </figcaption>
          </figure>
        </div>
      </div>

      <p className="mt-3 text-xs text-givie-muted">
        Your Category, People, Event, Status and Favorite won't be touched.
      </p>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Keep as is
        </Button>
        <Button onClick={() => onApply(state.info)}>Apply update</Button>
      </div>
    </>
  )
}

/** กรอบ modal ใช้ร่วมกันทุกหน้าจอ */
function ModalShell({
  onClose,
  children,
}: {
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-givie-navy/40 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-add-title"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="quick-add-title"
            className="text-xl font-bold text-givie-navy"
          >
            Quick Add ♡
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-givie-muted transition-colors hover:bg-givie-light-blue/60 focus-visible:outline-2 focus-visible:outline-givie-blue"
            aria-label="Close Quick Add"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </section>
    </div>
  )
}

export default QuickAddModal