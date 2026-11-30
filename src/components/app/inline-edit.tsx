import { cn } from 'cn'
import { PencilIcon } from 'lucide-react'
import { useRef, useState } from 'react'

export function InlineEdit({
  value,
  onSave,
  label,
  placeholder,
  allowEmpty = false,
  isDisabled,
  className,
  inputClassName,
}: {
  value: string | undefined
  onSave: (value: string) => Promise<unknown> | void
  label: string
  placeholder?: string
  allowEmpty?: boolean
  isDisabled?: boolean
  className?: string
  inputClassName?: string
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const skipCommit = useRef(false)

  if (isDisabled) return <span className={className}>{value}</span>

  if (!editing) {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={() => {
          setDraft(value)
          setEditing(true)
        }}
        className={cn(
          'group -mx-1.5 inline-flex max-w-[calc(100%+0.75rem)] items-center gap-2 rounded-lg px-1.5 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring',
          className,
        )}
      >
        <span className={cn('truncate', !value && 'text-muted-foreground')}>
          {value || placeholder}
        </span>
        <PencilIcon className="size-[0.55em] shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
      </button>
    )
  }

  const commit = () => {
    if (skipCommit.current) {
      skipCommit.current = false
      setEditing(false)
      return
    }
    setEditing(false)
    const next = draft?.trim() ?? ''
    if (next === (value?.trim() ?? '')) return
    if (!next && !allowEmpty) return
    void onSave(next)
  }

  return (
    <input
      autoFocus
      aria-label={label}
      value={draft ?? ''}
      placeholder={placeholder}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => event.target.select()}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit()
        if (event.key === 'Escape') {
          skipCommit.current = true
          setDraft(value)
          setEditing(false)
        }
      }}
      className={cn(
        '-mx-1.5 w-full max-w-xl rounded-lg bg-muted/50 px-1.5 outline-none ring-2 ring-ring placeholder:text-muted-foreground',
        className,
        inputClassName,
      )}
    />
  )
}
