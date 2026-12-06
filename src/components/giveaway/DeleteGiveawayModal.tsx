import { useEffect } from 'react'
import { Trash2, X } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useGiveaways } from '../../context/useGiveaways'
import type { Giveaway } from '../../types/giveaway'
import { formatEventDate } from '../../utils/date'
import { statusLabels } from '../../utils/giveawayStatus'

interface DeleteGiveawayModalProps {
  giveaway: Giveaway
  onConfirm: () => void
  onClose: () => void
}

function DeleteGiveawayModal({
  giveaway,
  onConfirm,
  onClose,
}: DeleteGiveawayModalProps) {
  const { getStatus } = useGiveaways()
  const status = getStatus(giveaway)

  // กด Escape เพื่อปิด
  useEffect(() => {
    function handleKeyDown(keyEvent: KeyboardEvent) {
      if (keyEvent.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-givie-navy/40 p-4"
      onClick={onClose}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-giveaway-title"
        aria-describedby="delete-giveaway-desc"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2
            id="delete-giveaway-title"
            className="text-xl font-bold text-givie-navy"
          >
            Delete this giveaway?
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

        <div className="rounded-2xl bg-givie-lilac/60 p-4">
          <p className="truncate text-sm font-semibold text-givie-navy">
            {giveaway.title}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant={status}>{statusLabels[status]}</Badge>
            <span className="text-xs text-givie-muted">
              Saved on {formatEventDate(giveaway.createdAt.slice(0, 10))}
            </span>
          </div>
        </div>

        <div id="delete-giveaway-desc" className="mt-4">
          <p className="text-sm font-semibold text-givie-navy">
            What will happen
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-givie-muted">
            <li>
              It’s removed from Givie, along with its categories, people,
              status and favorite mark.
            </li>
            <li>The original post on social media isn’t affected.</li>
            <li>You’ll have a few seconds to undo right after.</li>
          </ul>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          {/* โฟกัสที่ Cancel ก่อน กันกด Enter พลาด */}
          <Button variant="secondary" onClick={onClose} autoFocus>
            Cancel
          </Button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-givie-navy px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-givie-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-teal"
          >
            <Trash2 size={16} />
            Delete giveaway
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteGiveawayModal