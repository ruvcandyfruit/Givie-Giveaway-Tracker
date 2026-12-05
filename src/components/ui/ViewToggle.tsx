import { Grid2X2, List } from 'lucide-react'

export type ViewMode = 'list' | 'gallery'

interface ViewToggleProps {
  value: ViewMode
  onChange: (mode: ViewMode) => void
}

function ViewToggle({ value, onChange }: ViewToggleProps) {
  const options = [
    { mode: 'list' as const, label: 'Switch to list view', icon: List },
    { mode: 'gallery' as const, label: 'Switch to gallery view', icon: Grid2X2 },
  ]

  return (
    <div className="flex shrink-0 items-center gap-1 rounded-lg bg-givie-light-blue/70 p-1">
      {options.map(({ mode, label, icon: Icon }) => (
        <button
          key={mode}
          type="button"
          onClick={() => onChange(mode)}
          aria-label={label}
          aria-pressed={value === mode}
          className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
            value === mode
              ? 'bg-white text-givie-blue shadow-sm'
              : 'text-givie-muted hover:bg-white/50'
          }`}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  )
}

export default ViewToggle