import { useEffect, useState } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'
import Button from '../ui/Button'
import { useGiveaways } from '../../context/useGiveaways'
import type { DeleteEventMode } from '../../context/GiveawayContext'
import type { GiveawayEvent } from '../../types/event'
import { formatEventDate } from '../../utils/date'
import { getEventCounts, getEventPhase } from '../../utils/event'

interface DeleteEventModalProps {
  event: GiveawayEvent
  onClose: () => void
  onDeleted: () => void
}

type Step = 'choose' | 'confirm'

function DeleteEventModal({ event, onClose, onDeleted }: DeleteEventModalProps) {
  const { giveaways, getStatus, deleteEvent } = useGiveaways()

  const counts = getEventCounts(event.id, giveaways, getStatus)
  const hasGiveaways = counts.total > 0
  const isActive = getEventPhase(event) !== 'ended'

  const [step, setStep] = useState<Step>(hasGiveaways ? 'choose' : 'confirm')
  const [mode, setMode] = useState<DeleteEventMode>('keep-as-collected')
  const [understood, setUnderstood] = useState(false)

  // กด Escape เพื่อปิด
  useEffect(() => {
    function handleKeyDown(keyEvent: KeyboardEvent) {
      if (keyEvent.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const needsAck = isActive
  const canDelete = !needsAck || understood

  function handleDelete() {
    if (!canDelete) return
    deleteEvent(event.id, mode)
    onDeleted()
  }

  const giveawayWord = counts.total === 1 ? 'giveaway' : 'giveaways'

  const options: { value: DeleteEventMode; title: string; text: string }[] = [
    {
      value: 'keep-as-collected',
      title: 'Keep them in my collection',
      text: `The ${counts.total} ${giveawayWord} stay in Givie without an event, and are marked as Collected.`,
    },
    {
      value: 'delete-giveaways',
      title: 'Delete them too',
      text: `The ${counts.total} ${giveawayWord} in this event are removed for good.`,
    },
  ]

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-givie-navy/40 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-event-title"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2
            id="delete-event-title"
            className="min-w-0 truncate text-xl font-bold text-givie-navy"
          >
            Delete “{event.name}”?
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-2 text-givie-muted transition-colors hover:bg-givie-light-blue/60 focus-visible:outline-2 focus-visible:outline-givie-blue"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* ---------- เลือกวิธีจัดการ Giveaway ---------- */}
        {step === 'choose' && (
          <>
            <fieldset>
              <legend className="text-sm text-givie-muted">
                This event has {counts.total} {giveawayWord}. What should
                happen to them?
              </legend>

              <div className="mt-3 space-y-2">
                {options.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                      mode === option.value
                        ? 'border-givie-blue bg-givie-lilac/60'
                        : 'border-givie-light-blue bg-white hover:bg-givie-light-blue/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="delete-mode"
                      value={option.value}
                      checked={mode === option.value}
                      onChange={() => setMode(option.value)}
                      className="mt-1 h-4 w-4 shrink-0 accent-givie-blue"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-givie-navy">
                        {option.title}
                      </span>
                      <span className="mt-1 block text-xs text-givie-muted">
                        {option.text}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={() => setStep('confirm')}>Continue</Button>
            </div>
          </>
        )}

        {/* ---------- ยืนยัน ---------- */}
        {step === 'confirm' && (
          <>
            {isActive && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl bg-givie-butter/80 p-4"
              >
                <AlertTriangle
                  size={20}
                  className="mt-0.5 shrink-0 text-givie-navy"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-givie-navy">
                    This event hasn’t ended yet
                  </p>
                  <p className="mt-1 text-xs text-givie-muted">
                    It runs until {formatEventDate(event.endDate)}. Deleting it
                    now means you’ll stop tracking it.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 rounded-2xl bg-givie-lilac/60 p-4">
              <p className="text-sm font-semibold text-givie-navy">
                What will happen
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-givie-muted">
                <li>The event “{event.name}” will be deleted.</li>
                {!hasGiveaways && <li>No giveaways are linked to it.</li>}
                {hasGiveaways && mode === 'keep-as-collected' && (
                  <li>
                    {counts.total} {giveawayWord} will be kept without an event
                    and marked as Collected. Their tags and favorites stay.
                  </li>
                )}
                {hasGiveaways && mode === 'delete-giveaways' && (
                  <li>
                    {counts.total} {giveawayWord} will be permanently deleted.
                  </li>
                )}
              </ul>
              <p className="mt-2 text-xs font-medium text-givie-navy">
                This can’t be undone.
              </p>
            </div>

            {needsAck && (
              <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-givie-navy">
                <input
                  type="checkbox"
                  checked={understood}
                  onChange={(e) => setUnderstood(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-givie-blue"
                />
                <span>I understand this event is still ongoing.</span>
              </label>
            )}

            <div className="mt-6 flex justify-end gap-2">
              {hasGiveaways ? (
                <Button variant="ghost" onClick={() => setStep('choose')}>
                  Back
                </Button>
              ) : (
                <Button variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
              )}
              <Button onClick={handleDelete} disabled={!canDelete}>
                <Trash2 size={16} />
                Delete event
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default DeleteEventModal