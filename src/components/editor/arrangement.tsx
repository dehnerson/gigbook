import { cn } from 'cn'
import { ChevronDownIcon, PlusIcon, SlidersHorizontalIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSortable } from '@/components/app/sortable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { displayChord } from '@/lib/music/chords'
import { chartChords } from '@/lib/music/chordpro'
import type { Notation } from '@/lib/music/pitch'
import type { VersionShape } from '@/lib/music/shapes'
import type { Workspace } from '@/lib/workspace'
import { m } from '@/paraglide/messages'
import { DetailsPanel } from './details-panel'
import { SectionPanel } from './section-panel'
import type { EditorEntry, EditorVersion } from './types'

function versionFacts(version: EditorVersion, notation: Notation) {
  const facts = [
    displayChord(version.concertKey, 0, 0, notation),
    version.timeSignature,
  ]
  if (version.bpm) facts.push(`${version.bpm} bpm`)
  if (version.suggestedCapo > 0)
    facts.push(`${m.capo()} ${version.suggestedCapo}`)
  const tuning = version.tuning
    .map((note) => note.replace(/\d+$/, ''))
    .join(' ')
  if (tuning) facts.push(tuning)
  return facts.join(' · ')
}

function VersionRow({
  version,
  timeline,
  notation,
  songTitle,
  isOnlyVersion,
  workspace,
  open,
  onSelect,
}: {
  version: EditorVersion
  timeline: Array<EditorEntry>
  notation: Notation
  songTitle: string
  isOnlyVersion: boolean
  workspace?: Workspace
  open: boolean
  onSelect: (id: string | null) => void
}) {
  return (
    <div
      className={cn('rounded-2xl border bg-card', open && 'border-primary/40')}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onSelect(open ? null : 'details')}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <SlidersHorizontalIcon className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">
            {m.versionDetails()}
          </span>
          <span className="block truncate text-sm text-muted-foreground">
            {versionFacts(version, notation)}
          </span>
        </span>
        <ChevronDownIcon
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open ? (
        <div className="border-t p-4 sm:p-5">
          <DetailsPanel
            version={version}
            timeline={timeline}
            notation={notation}
            songTitle={songTitle}
            isOnlyVersion={isOnlyVersion}
            workspace={workspace}
          />
        </div>
      ) : null}
    </div>
  )
}

function AddSection({
  empty,
  onAdd,
}: {
  empty: boolean
  onAdd: (name: string) => void
}) {
  const [composing, setComposing] = useState(false)
  const [name, setName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const showForm = empty || composing
  const suggestions = [
    m.sectionIntro(),
    m.sectionVerse(),
    m.sectionChorus(),
    m.sectionBridge(),
    m.sectionSolo(),
    m.sectionOutro(),
  ]

  useEffect(() => {
    if (composing) inputRef.current?.focus()
  }, [composing])

  const add = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setName('')
    setComposing(false)
  }

  return (
    <div className="space-y-3">
      {empty ? (
        <p className="rounded-2xl border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
          {m.noSectionsYet()}
        </p>
      ) : (
        <Button
          variant="outline"
          aria-expanded={composing}
          onPress={() => setComposing((open) => !open)}
        >
          <PlusIcon />
          {m.addSection()}
        </Button>
      )}
      {showForm ? (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault()
            add(name)
          }}
        >
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={m.sectionName()}
              aria-label={m.sectionName()}
            />
            <Button type="submit" size="icon" aria-label={m.addSection()}>
              <PlusIcon />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => add(suggestion)}
                className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </form>
      ) : null}
    </div>
  )
}

export function Arrangement({
  version,
  songTitle,
  isOnlyVersion,
  timeline,
  shapes,
  notation,
  selected,
  onSelect,
  onReorder,
  onAdd,
  workspace,
}: {
  version: EditorVersion
  songTitle: string
  isOnlyVersion: boolean
  timeline: Array<EditorEntry>
  shapes: Array<VersionShape>
  notation: Notation
  selected: string | null
  onSelect: (id: string | null) => void
  onReorder: (entryIds: Array<string>) => void
  onAdd: (name: string) => void
  workspace?: Workspace
}) {
  const landed = useRef(false)
  useEffect(() => {
    if (!landed.current) {
      landed.current = true
      return
    }
    if (!selected || selected === 'details') return
    document.getElementById(`section-${selected}`)?.scrollIntoView({
      block: 'nearest',
    })
  }, [selected])

  const { order, dragging, itemProps, move } = useSortable(
    timeline.map((entry) => entry.entryId),
    onReorder,
  )
  const byId = new Map(timeline.map((entry) => [entry.entryId, entry]))
  const palette = [
    ...new Set(
      timeline.flatMap((entry) =>
        entry.section.chartBody ? chartChords(entry.section.chartBody) : [],
      ),
    ),
  ]

  return (
    <div className="space-y-6">
      <VersionRow
        version={version}
        timeline={timeline}
        notation={notation}
        songTitle={songTitle}
        isOnlyVersion={isOnlyVersion}
        workspace={workspace}
        open={selected === 'details'}
        onSelect={onSelect}
      />
      <div className="space-y-3">
        <ol className="space-y-2">
          {order.map((entryId, index) => {
            const entry = byId.get(entryId)
            if (!entry) return null
            const { onDragOver, ...dragHandleProps } = itemProps(entryId)
            return (
              <li
                key={entryId}
                onDragOver={onDragOver}
                className={cn(dragging === entryId && 'opacity-50')}
              >
                <SectionPanel
                  entry={entry}
                  timeline={timeline}
                  version={version}
                  palette={palette}
                  notation={notation}
                  shapes={shapes}
                  open={selected === entryId}
                  index={index}
                  count={order.length}
                  onSelect={onSelect}
                  onMove={(direction) => move(entryId, direction)}
                  dragHandleProps={dragHandleProps}
                />
              </li>
            )
          })}
        </ol>
        <AddSection empty={order.length === 0} onAdd={onAdd} />
      </div>
    </div>
  )
}
