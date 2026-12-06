import type { ChangeEvent, KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { addTags, hasTag, tagKey } from '../../utils/tags'

interface TagInputProps {
  id: string
  label: string
  value: string[]
  onChange: (tags: string[]) => void
  /** ข้อความที่พิมพ์ค้างอยู่ (ให้ฟอร์มรู้ เพื่อบันทึกให้ตอนกด Save) */
  draft: string
  onDraftChange: (draft: string) => void
  suggestions: string[]
  placeholder?: string
}

function TagInput({
  id,
  label,
  value,
  onChange,
  draft,
  onDraftChange,
  suggestions,
  placeholder,
}: TagInputProps) {
  function commit(raws: string[]) {
    const next = addTags(value, raws, suggestions)
    if (next !== value) onChange(next)
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const text = event.target.value

    // พิมพ์เครื่องหมาย , = จบ Tag หนึ่งอัน (รองรับคีย์บอร์ดมือถือ)
    if (text.includes(',')) {
      const parts = text.split(',')
      commit(parts.slice(0, -1))
      onDraftChange(parts[parts.length - 1])
      return
    }

    onDraftChange(text)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault() // ไม่ให้ Enter ไป submit ฟอร์ม
      commit([draft])
      onDraftChange('')
    } else if (event.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  function addDraft() {
    commit([draft])
    onDraftChange('')
  }

  function addSuggestion(name: string) {
    commit([name])
    onDraftChange('')
  }

  const typed = tagKey(draft)
  const shownSuggestions = suggestions
    .filter((s) => !hasTag(value, s) && (!typed || tagKey(s).includes(typed)))
    .slice(0, 10)

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-givie-navy">
        {label}
      </label>

      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {value.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-givie-lilac py-1 pl-3 pr-1 text-sm text-givie-navy"
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((t) => t !== tag))}
                aria-label={`Remove ${tag}`}
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-givie-blue"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2 flex gap-2">
        <input
          id={id}
          type="text"
          autoComplete="off"
          maxLength={40}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-givie-light-blue bg-white px-4 py-3 text-sm text-givie-navy placeholder:text-givie-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
        />
        <button
          type="button"
          onClick={addDraft}
          disabled={!draft.trim()}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-givie-lavender px-3 text-sm font-medium text-givie-navy transition-colors hover:bg-givie-light-blue focus-visible:outline-2 focus-visible:outline-givie-blue disabled:opacity-50"
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      {shownSuggestions.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${label} suggestions`}>
          {shownSuggestions.map((name) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => addSuggestion(name)}
                className="rounded-full border border-givie-light-blue bg-white px-3 py-1.5 text-xs text-givie-blue transition-colors hover:bg-givie-light-blue/60 focus-visible:outline-2 focus-visible:outline-givie-blue"
              >
                + {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default TagInput