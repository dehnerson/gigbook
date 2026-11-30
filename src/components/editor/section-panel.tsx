import { cn } from 'cn'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  EllipsisIcon,
  GripVerticalIcon,
  GuitarIcon,
  RepeatIcon,
  Trash2Icon,
  UnlinkIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { ConfirmDialog } from '@/components/app/confirm-dialog'
import { useDebounced } from '@/components/app/save'
import { Stepper } from '@/components/app/stepper'
import { partName } from '@/components/sheet/parts'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { displayChord } from '@/lib/music/chords'
import { chartChords } from '@/lib/music/chordpro'
import type { Notation } from '@/lib/music/pitch'
import type { VersionShape } from '@/lib/music/shapes'
import { allParts, GUITAR_PART_ID, partTuning } from '@/lib/parts'
import type { Instrument } from '@/lib/parts'
import { m } from '@/paraglide/messages'
import { ChartEditor, textareaClass } from './chart-editor'
import { TabEditor } from './tab-editor'
import type { EditorEntry, EditorLine, EditorVersion } from './types'
import { useEditor } from './use-editor'

function LineCard({
  line,
  version,
  notation,
  shapes,
}: {
  line: EditorLine
  version: EditorVersion
  notation: Notation
  shapes: Array<VersionShape>
}) {
  const { mutations, save } = useEditor()
  const [confirm, setConfirm] = useState(false)
  const part = allParts(version.parts).find((item) => item.id === line.partId)
  const tuning = part ? partTuning(part, version.tuning) : version.tuning
  const isEmpty = (line.measures?.length ?? 0) === 0

  return (
    <div className="rounded-2xl border bg-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <GuitarIcon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[0.65rem] font-semibold tracking-widest text-muted-foreground uppercase">
            {m.tabPart()}
          </div>
          <div className="text-sm font-medium">
            {part ? partName(part) : line.partId}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={m.removeLine()}
          onPress={() => {
            if (isEmpty)
              void save(() => mutations.removeLine({ lineId: line._id }))
            else setConfirm(true)
          }}
        >
          <Trash2Icon />
        </Button>
      </div>
      <div className="p-4">
        <TabEditor
          line={line}
          tuning={tuning}
          timeSignature={version.timeSignature}
          bpm={version.bpm}
          notation={notation}
          shapes={part?.instrument === 'guitar' ? shapes : []}
        />
      </div>
      <ConfirmDialog
        isOpen={confirm}
        onOpenChange={setConfirm}
        title={m.removeLineConfirm()}
        confirmLabel={m.remove()}
        onConfirm={() => mutations.removeLine({ lineId: line._id })}
      />
    </div>
  )
}

function AddLine({
  entry,
  version,
}: {
  entry: EditorEntry
  version: EditorVersion
}) {
  const { mutations, save } = useEditor()
  const [name, setName] = useState('')
  const [instrument, setInstrument] = useState<Instrument>('guitar')
  const guitarTaken = entry.lines.some((line) => line.partId === GUITAR_PART_ID)
  const missing = allParts(version.parts).filter(
    (part) => !entry.lines.some((line) => line.partId === part.id),
  )

  const addFor = (partId?: string) =>
    void save(() => mutations.addLine({ sectionId: entry.section._id, partId }))

  const addNamed = () => {
    const trimmed = name.trim()
    if (instrument === 'guitar' && !trimmed && !guitarTaken) {
      addFor(undefined)
      return
    }
    void save(async () => {
      const partId = await mutations.addPart({
        versionId: version._id,
        instrument,
        name: trimmed || undefined,
      })
      await mutations.addLine({ sectionId: entry.section._id, partId })
    })
    setName('')
  }

  return (
    <div className="space-y-3">
      {!guitarTaken ? (
        <button
          type="button"
          onClick={() => addFor(undefined)}
          className="flex w-full items-center gap-3 rounded-2xl border border-dashed p-4 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <GuitarIcon className="size-5" />
          </span>
          <span>
            <span className="block font-medium">{m.addTab()}</span>
            <span className="block text-xs text-muted-foreground">
              {m.addTabHint()}
            </span>
          </span>
        </button>
      ) : null}
      {missing
        .filter((part) => part.id !== GUITAR_PART_ID)
        .map((part) => (
          <button
            key={part.id}
            type="button"
            onClick={() => addFor(part.id)}
            className="flex w-full items-center gap-3 rounded-2xl border border-dashed p-4 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <GuitarIcon className="size-5" />
            </span>
            <span className="font-medium">
              {m.addPartTab({ name: partName(part) })}
            </span>
          </button>
        ))}
      {guitarTaken ? (
        <form
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed p-4"
          onSubmit={(event) => {
            event.preventDefault()
            addNamed()
          }}
        >
          <Select
            aria-label={m.instrument()}
            value={instrument}
            className="w-36"
            options={[
              { id: 'guitar', label: m.partGuitar() },
              { id: 'bass', label: m.partBass() },
            ]}
            onChange={(id) => setInstrument(id as Instrument)}
          />
          <Input
            value={name}
            aria-label={m.partName()}
            placeholder={m.newPartPlaceholder()}
            maxLength={60}
            onChange={(event) => setName(event.target.value)}
            className="w-48"
          />
          <Button
            type="submit"
            variant="outline"
            isDisabled={instrument === 'guitar' && !name.trim()}
          >
            {m.addTab()}
          </Button>
        </form>
      ) : null}
    </div>
  )
}

function Disclosure({
  label,
  detail,
  defaultOpen,
  children,
}: {
  label: string
  detail?: string
  defaultOpen: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-xl border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <span className="text-sm font-medium">{label}</span>
        {detail ? (
          <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
            {detail}
          </span>
        ) : (
          <span className="flex-1" />
        )}
        <ChevronDownIcon
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open ? (
        <div className="space-y-4 border-t px-3 py-3">{children}</div>
      ) : null}
    </div>
  )
}

function sectionPreview(
  entry: EditorEntry,
  version: EditorVersion,
  notation: Notation,
) {
  const symbols = entry.section.chartBody
    ? chartChords(entry.section.chartBody)
    : []
  if (symbols.length > 0) {
    const shown = symbols
      .slice(0, 6)
      .map((symbol) => displayChord(symbol, 0, 0, notation))
    const text = shown.join(' ')
    return {
      text: symbols.length > 6 ? `${text}…` : text,
      chords: true,
    }
  }
  if (entry.lines.length === 0) return { text: '', chords: false }
  if (entry.lines.length === 1) {
    const line = entry.lines[0]
    const part = allParts(version.parts).find((item) => item.id === line.partId)
    return { text: part ? partName(part) : line.partId, chords: false }
  }
  return {
    text: m.partCount({ count: String(entry.lines.length) }),
    chords: false,
  }
}

function tabDetail(entry: EditorEntry, version: EditorVersion) {
  if (entry.lines.length !== 1) return undefined
  const line = entry.lines[0]
  const part = allParts(version.parts).find((item) => item.id === line.partId)
  return part ? partName(part) : line.partId
}

export function SectionPanel({
  entry,
  timeline,
  version,
  palette,
  notation,
  shapes,
  open,
  index,
  count,
  onSelect,
  onMove,
  dragHandleProps,
}: {
  entry: EditorEntry
  timeline: Array<EditorEntry>
  version: EditorVersion
  palette: Array<string>
  notation: Notation
  shapes: Array<VersionShape>
  open: boolean
  index: number
  count: number
  onSelect: (id: string | null) => void
  onMove: (direction: -1 | 1) => void
  dragHandleProps: HTMLAttributes<HTMLSpanElement>
}) {
  const { mutations, save } = useEditor()
  const [name, setName] = useState(entry.section.name)
  const [notes, setNotes] = useState(entry.section.notes ?? '')
  const [confirm, setConfirm] = useState(false)
  const uses = timeline.filter((item) => item.sectionId === entry.sectionId)
  const preview = sectionPreview(entry, version, notation)

  useEffect(() => {
    if (open) return
    setName(entry.section.name)
    setNotes(entry.section.notes ?? '')
  }, [open, entry.section.name, entry.section.notes])

  const saveName = useDebounced((value: string) => {
    if (value.trim())
      void save(() =>
        mutations.updateSection({
          sectionId: entry.section._id,
          name: value.trim(),
        }),
      )
  })
  const saveNotes = useDebounced((value: string) => {
    void save(() =>
      mutations.updateSection({ sectionId: entry.section._id, notes: value }),
    )
  })

  const dropEntry = () => {
    const ids = timeline.map((item) => item.entryId)
    const at = ids.indexOf(entry.entryId)
    const neighbours = ids.filter((id) => id !== entry.entryId)
    onSelect(neighbours.at(Math.min(at, neighbours.length - 1)) ?? null)
    return mutations.removeEntry({
      versionId: version._id,
      entryId: entry.entryId,
    })
  }

  const repeated = uses.length > 1

  return (
    <div
      id={`section-${entry.entryId}`}
      className={cn('rounded-2xl border bg-card', open && 'border-primary/40')}
    >
      <div
        className={cn(
          'flex items-center gap-1 px-1.5 py-1.5',
          open && 'flex-wrap',
        )}
      >
        <span
          {...dragHandleProps}
          className="grid size-8 shrink-0 cursor-grab place-items-center text-muted-foreground/50 hover:text-muted-foreground"
        >
          <GripVerticalIcon className="size-4" />
        </span>
        {open ? (
          <>
            <span className="w-5 shrink-0 text-right font-mono text-xs text-muted-foreground">
              {index + 1}
            </span>
            <input
              value={name}
              aria-label={m.sectionName()}
              onChange={(event) => {
                setName(event.target.value)
                saveName.call(event.target.value)
              }}
              className="h-9 min-w-32 flex-1 rounded-lg bg-transparent px-1 text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            {repeated ? (
              <RepeatIcon
                className="size-3.5 shrink-0 text-primary"
                aria-label={m.repeatedSection()}
              />
            ) : null}
            <Stepper
              label={m.repeatCount()}
              value={entry.repeat ?? 1}
              min={1}
              max={16}
              format={(value) => `×${value}`}
              onChange={(repeat) =>
                void save(() =>
                  mutations.setRepeat({
                    versionId: version._id,
                    entryId: entry.entryId,
                    repeat,
                  }),
                )
              }
              className="ml-auto shrink-0"
            />
            <DropdownMenuTrigger>
              <Button variant="ghost" size="icon-sm" aria-label={m.more()}>
                <EllipsisIcon />
              </Button>
              <DropdownMenu placement="bottom end" className="w-56">
                <DropdownMenuItem
                  textValue={m.moveUp()}
                  isDisabled={index <= 0}
                  onAction={() => onMove(-1)}
                >
                  <ArrowUpIcon />
                  {m.moveUp()}
                </DropdownMenuItem>
                <DropdownMenuItem
                  textValue={m.moveDown()}
                  isDisabled={index >= count - 1}
                  onAction={() => onMove(1)}
                >
                  <ArrowDownIcon />
                  {m.moveDown()}
                </DropdownMenuItem>
                <DropdownMenuItem
                  textValue={m.repeat()}
                  onAction={() =>
                    void save(() =>
                      mutations.repeatSection({
                        versionId: version._id,
                        sectionId: entry.section._id,
                      }),
                    )
                  }
                >
                  <RepeatIcon />
                  {m.repeat()}
                </DropdownMenuItem>
                {repeated ? (
                  <DropdownMenuItem
                    textValue={m.detach()}
                    onAction={() =>
                      void save(() =>
                        mutations.detachEntry({
                          versionId: version._id,
                          entryId: entry.entryId,
                        }),
                      )
                    }
                  >
                    <UnlinkIcon />
                    {m.detach()}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  textValue={m.removeSection()}
                  variant="destructive"
                  onAction={() => setConfirm(true)}
                >
                  <Trash2Icon />
                  {m.removeSection()}
                </DropdownMenuItem>
              </DropdownMenu>
            </DropdownMenuTrigger>
            <button
              type="button"
              aria-expanded
              aria-label={entry.section.name}
              onClick={() => onSelect(null)}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ChevronDownIcon className="size-4 rotate-180" />
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-expanded={false}
            onClick={() => onSelect(entry.entryId)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1.5 pr-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="w-5 shrink-0 text-right font-mono text-xs text-muted-foreground">
              {index + 1}
            </span>
            <span
              className={cn(
                'truncate font-medium',
                preview.text ? 'max-w-[50%] shrink-0' : 'min-w-0 flex-1',
              )}
            >
              {entry.section.name}
            </span>
            {preview.text ? (
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-xs text-muted-foreground',
                  preview.chords && 'font-mono',
                )}
              >
                {preview.text}
              </span>
            ) : null}
            {entry.repeat && entry.repeat > 1 ? (
              <span className="shrink-0 font-mono text-xs font-semibold text-primary">
                ×{entry.repeat}
              </span>
            ) : null}
            {repeated ? (
              <RepeatIcon
                className="size-3.5 shrink-0 text-primary"
                aria-label={m.repeatedSection()}
              />
            ) : null}
            <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
          </button>
        )}
      </div>

      {open ? (
        <div className="space-y-4 border-t px-4 py-4">
          {repeated ? (
            <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-sm">
              <RepeatIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{m.repeatedHint({ count: String(uses.length) })}</span>
            </div>
          ) : null}
          <ChartEditor
            key={entry.section._id}
            sectionId={entry.section._id}
            chartBody={entry.section.chartBody}
            strumming={entry.section.strumming}
            palette={palette}
            notation={notation}
            timeSignature={version.timeSignature}
          />
          <Disclosure
            label={m.performanceNotes()}
            defaultOpen={Boolean(entry.section.notes?.trim())}
          >
            <textarea
              value={notes}
              rows={2}
              placeholder={m.notesPlaceholder()}
              onChange={(event) => {
                setNotes(event.target.value)
                saveNotes.call(event.target.value)
              }}
              className={`${textareaClass} font-sans`}
            />
          </Disclosure>
          <Disclosure
            label={
              entry.lines.length > 1
                ? m.partCount({ count: String(entry.lines.length) })
                : m.tabPart()
            }
            detail={tabDetail(entry, version)}
            defaultOpen={entry.lines.length > 0}
          >
            {entry.lines.map((line) => (
              <LineCard
                key={line._id}
                line={line}
                version={version}
                notation={notation}
                shapes={shapes}
              />
            ))}
            <AddLine entry={entry} version={version} />
          </Disclosure>
        </div>
      ) : null}

      <ConfirmDialog
        isOpen={confirm}
        onOpenChange={setConfirm}
        title={m.removeSectionConfirm({ name: entry.section.name })}
        description={repeated ? m.removeRepeatHint() : undefined}
        confirmLabel={m.remove()}
        onConfirm={dropEntry}
      />
    </div>
  )
}
