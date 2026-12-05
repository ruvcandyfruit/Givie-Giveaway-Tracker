interface UndoToastProps {
  message: string
  onUndo: () => void
}

function UndoToast({ message, onUndo }: UndoToastProps) {
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-24 z-[70] mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl bg-givie-navy px-4 py-3 text-sm text-white shadow-lg md:bottom-8"
    >
      <span className="min-w-0 truncate">{message}</span>

      <button
        type="button"
        onClick={onUndo}
        className="shrink-0 rounded-lg bg-white/15 px-3 py-1.5 font-semibold transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Undo
      </button>
    </div>
  )
}

export default UndoToast