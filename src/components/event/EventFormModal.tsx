import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useGiveaways } from '../../context/useGiveaways'
import type { GiveawayEvent } from '../../types/event'
import { formatEventDate } from '../../utils/date'
import { getDateChangeImpact } from '../../utils/event'
import type { StatusChange } from '../../utils/event'
import { getTodayBangkok, statusLabels } from '../../utils/giveawayStatus'

interface EventFormModalProps {
  /** ถ้าส่งมา = โหมดแก้ไข, ถ้าไม่ส่ง = สร้างใหม่ */
  event?: GiveawayEvent
  onClose: () => void
  onSaved: (event: GiveawayEvent) => void
}

interface FormErrors {
  name?: string
  startDate?: string
  endDate?: string
}

type Step = { name: 'form' } | { name: 'confirm'; impact: StatusChange[] }

const inputClass =
  'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-givie-navy placeholder:text-givie-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue'

function EventFormModal({ event, onClose, onSaved }: EventFormModalProps) {
  const { giveaways, addEvent, updateEvent } = useGiveaways()
  const nameRef = useRef<HTMLInputElement>(null)
  const isEdit = event !== undefined

  const today = getTodayBangkok()
  const [name, setName] = useState(event?.name ?? '')
  const [location, setLocation] = useState(event?.location ?? '')
  const [startDate, setStartDate] = useState(event?.startDate ?? today)
  const [endDate, setEndDate] = useState(event?.endDate ?? today)
  const [errors, setErrors] = useState<FormErrors>({})
  const [step, setStep] = useState<Step>({ name: 'form' })

  // โฟกัสช่องชื่อทุกครั้งที่อยู่หน้าฟอร์ม
  useEffect(() => {
    if (step.name === 'form') nameRef.current?.focus()
  }, [step.name])

  // กด Escape เพื่อปิด
  useEffect(() => {
    function handleKeyDown(keyEvent: KeyboardEvent) {
      if (keyEvent.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function validate(): FormErrors {
    const found: FormErrors = {}

    if (!name.trim()) found.name = 'Please give your event a name.'
    if (!startDate) found.startDate = 'Please choose a start date.'
    if (!endDate) found.endDate = 'Please choose an end date.'
    if (startDate && endDate && endDate < startDate) {
      found.endDate = 'The end date can’t be before the start date.'
    }

    return found
  }

  function save() {
    const input = { name, location, startDate, endDate }

    if (event) {
      const updated = updateEvent(event.id, input)
      if (updated) onSaved(updated)
    } else {
      onSaved(addEvent(input))
    }
  }

  function handleSubmit(formEvent: FormEvent) {
    formEvent.preventDefault()

    const found = validate()
    setErrors(found)

    if (Object.keys(found).length > 0) {
      if (found.name) nameRef.current?.focus()
      return
    }

    // โหมดแก้ไข: ถ้าวันสิ้นสุดใหม่ทำให้สถานะรายการเปลี่ยน ให้เตือนก่อน
    if (event) {
      const impact = getDateChangeImpact(event, endDate, giveaways)
      if (impact.length > 0) {
        setStep({ name: 'confirm', impact })
        return
      }
    }

    save()
  }

  // ---------- หน้ายืนยันผลกระทบ ----------
  if (step.name === 'confirm') {
    const { impact } = step

    return (
      <ModalShell title="Before you save" onClose={onClose}>
        <div className="flex items-start gap-3 rounded-2xl bg-givie-butter/80 p-4">
          <AlertTriangle
            size={20}
            className="mt-0.5 shrink-0 text-givie-navy"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-givie-navy">
              New end date: {formatEventDate(endDate)}
            </p>
            <p className="mt-1 text-xs text-givie-muted">
              This will change the status of {impact.length}{' '}
              {impact.length === 1 ? 'giveaway' : 'giveaways'} in this event.
              Collected items stay Collected.
            </p>
          </div>
        </div>

        <ul className="mt-4 max-h-60 space-y-2 overflow-y-auto">
          {impact.map(({ giveaway, from, to }) => (
            <li
              key={giveaway.id}
              className="rounded-xl bg-givie-lilac/60 px-3 py-2"
            >
              <p className="truncate text-sm font-semibold text-givie-navy">
                {giveaway.title}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-givie-muted">
                <Badge variant={from}>{statusLabels[from]}</Badge>
                <span aria-label="changes to">→</span>
                <Badge variant={to}>{statusLabels[to]}</Badge>
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setStep({ name: 'form' })}>
            Back
          </Button>
          <Button onClick={save}>Save changes</Button>
        </div>
      </ModalShell>
    )
  }

  // ---------- หน้าฟอร์ม ----------
  return (
    <ModalShell
      title={isEdit ? 'Edit Event ♡' : 'New Event ♡'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <label
          htmlFor="event-name"
          className="text-sm font-medium text-givie-navy"
        >
          Event name
        </label>
        <input
          ref={nameRef}
          id="event-name"
          type="text"
          autoComplete="off"
          maxLength={80}
          placeholder="e.g. Birthday Cafe Event"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (errors.name) setErrors({ ...errors, name: undefined })
          }}
          aria-invalid={errors.name !== undefined}
          aria-describedby={errors.name ? 'event-name-error' : undefined}
          className={`${inputClass} ${
            errors.name ? 'border-givie-navy' : 'border-givie-light-blue'
          }`}
        />
        {errors.name && (
          <p
            id="event-name-error"
            role="alert"
            className="mt-2 text-xs font-medium text-givie-navy"
          >
            ⚠️ {errors.name}
          </p>
        )}

        <label
          htmlFor="event-location"
          className="mt-4 block text-sm font-medium text-givie-navy"
        >
          Location{' '}
          <span className="font-normal text-givie-muted">(optional)</span>
        </label>
        <input
          id="event-location"
          type="text"
          autoComplete="off"
          maxLength={80}
          placeholder="e.g. Siam Square, or Online"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={`${inputClass} border-givie-light-blue`}
        />

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-start"
              className="text-sm font-medium text-givie-navy"
            >
              Start date
            </label>
            <input
              id="event-start"
              type="date"
              value={startDate}
              onChange={(e) => {
                const value = e.target.value
                setStartDate(value)
                // ถ้าวันจบมาก่อนวันเริ่มที่เพิ่งเลือก ดันวันจบตามให้
                if (value && endDate && endDate < value) setEndDate(value)
                if (errors.startDate || errors.endDate) setErrors({})
              }}
              aria-invalid={errors.startDate !== undefined}
              aria-describedby={
                errors.startDate ? 'event-start-error' : undefined
              }
              className={`${inputClass} ${
                errors.startDate
                  ? 'border-givie-navy'
                  : 'border-givie-light-blue'
              }`}
            />
            {errors.startDate && (
              <p
                id="event-start-error"
                role="alert"
                className="mt-2 text-xs font-medium text-givie-navy"
              >
                ⚠️ {errors.startDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="event-end"
              className="text-sm font-medium text-givie-navy"
            >
              End date
            </label>
            <input
              id="event-end"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value)
                if (errors.endDate) setErrors({ ...errors, endDate: undefined })
              }}
              aria-invalid={errors.endDate !== undefined}
              aria-describedby={errors.endDate ? 'event-end-error' : undefined}
              className={`${inputClass} ${
                errors.endDate ? 'border-givie-navy' : 'border-givie-light-blue'
              }`}
            />
            {errors.endDate && (
              <p
                id="event-end-error"
                role="alert"
                className="mt-2 text-xs font-medium text-givie-navy"
              >
                ⚠️ {errors.endDate}
              </p>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs text-givie-muted">
          One-day event? Just keep the start and end date the same.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? 'Save' : 'Create Event'}</Button>
        </div>
      </form>
    </ModalShell>
  )
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-givie-navy/40 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="event-form-title"
            className="text-xl font-bold text-givie-navy"
          >
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-givie-muted transition-colors hover:bg-givie-light-blue/60 focus-visible:outline-2 focus-visible:outline-givie-blue"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </section>
    </div>
  )
}

export default EventFormModal