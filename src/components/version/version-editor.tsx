import { CheckIcon, EyeIcon, PencilIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { InlineEdit } from '@/components/app/inline-edit'
import { HeaderButtonLink, PageHeader } from '@/components/app/page-header'
import { SaveIndicator, useSaver } from '@/components/app/save'
import { Segmented } from '@/components/app/segmented'
import { Arrangement } from '@/components/editor/arrangement'
import type { EditorEntry, EditorVersion } from '@/components/editor/types'
import {
  EditorContext,
  useEditorMutations,
} from '@/components/editor/use-editor'
import { SongSheet } from '@/components/sheet/song-sheet'
import type { ChordShapeOverride } from '@/components/sheet/types'
import { DEFAULT_LAYERS } from '@/lib/sheet-layers'
import { songCrumbs } from '@/components/app/song-crumbs'
import type { Workspace } from '@/lib/workspace'
import { m } from '@/paraglide/messages'
import { useNotation } from '@/lib/use-notation'

export function VersionEditor({
  version,
  song,
  timeline,
  shapes,
  versionCount,
  mark,
  workspace,
}: {
  version: EditorVersion
  song: { _id: string; title: string; subTitle?: string }
  timeline: Array<EditorEntry>
  shapes: Array<ChordShapeOverride>
  versionCount: number
  mark?: ReactNode
  workspace?: Workspace
}) {
  const notation = useNotation()

  const versionLinkOptions = {
    to: workspace ? '/$workspace/versions/$versionId' : '/versions/$versionId',
    params: workspace
      ? { workspace: workspace.key, versionId: version._id }
      : { versionId: version._id },
  }

  const mutations = useEditorMutations()
  const saver = useSaver()
  const [selected, setSelected] = useState<string | null>(
    timeline[0]?.entryId ?? null,
  )
  const [pendingSection, setPendingSection] = useState<string | null>(null)
  const [view, setView] = useState<'edit' | 'preview'>('edit')

  useEffect(() => {
    if (pendingSection) {
      const created = timeline
        .filter((entry) => entry.sectionId === pendingSection)
        .at(-1)
      if (created) {
        setSelected(created.entryId)
        setPendingSection(null)
      }
      return
    }
    if (
      selected &&
      selected !== 'details' &&
      !timeline.some((entry) => entry.entryId === selected)
    )
      setSelected(timeline[0]?.entryId ?? null)
  }, [timeline, selected, pendingSection])

  const patch = (values: Partial<Omit<EditorVersion, '_id' | 'songId'>>) =>
    void saver.run(() =>
      mutations.updateMeta({ versionId: version._id, ...values }),
    )

  return (
    <EditorContext.Provider value={{ mutations, save: saver.run }}>
      <div>
        <PageHeader
          breadcrumbs={songCrumbs({
            workspace,
            songId: song._id,
            title: song.title,
          })}
          title={
            <span className="inline-flex min-w-0 items-center gap-3">
              {mark}
              <InlineEdit
                label={m.versionName()}
                value={version.name}
                onSave={(name) => patch({ name })}
              />
            </span>
          }
          subtitle={
            <InlineEdit
              label={m.artist()}
              value={version.artist}
              placeholder={m.artistPlaceholder()}
              allowEmpty
              onSave={(artist) => patch({ artist })}
            />
          }
          actions={
            <div className="flex items-start gap-2">
              <Segmented
                aria-label={m.view()}
                value={view}
                onChange={setView}
                options={[
                  {
                    id: 'edit',
                    label: <span className="hidden sm:inline">{m.edit()}</span>,
                    icon: PencilIcon,
                  },
                  {
                    id: 'preview',
                    label: (
                      <span className="hidden sm:inline">{m.preview()}</span>
                    ),
                    icon: EyeIcon,
                  },
                ]}
              />
              <div className="flex flex-col">
                <HeaderButtonLink {...versionLinkOptions}>
                  <CheckIcon />
                  {m.done()}
                </HeaderButtonLink>
                <div className="relative mt-1 h-4">
                  <div className="absolute top-0 right-0">
                    <SaveIndicator
                      state={saver.state}
                      className="whitespace-nowrap"
                    />
                  </div>
                </div>
              </div>
            </div>
          }
        />

        {view === 'preview' ? (
          <div className="rounded-3xl border bg-card p-6 sm:p-10 [--sheet-bg:var(--card)]">
            <SongSheet
              version={version}
              song={song}
              timeline={timeline}
              shapes={shapes}
              settings={{
                capo: version.suggestedCapo,
                transpose: 0,
                notation,
                layers: DEFAULT_LAYERS,
                scale: 1,
              }}
              versionId={version._id}
              canEdit
              showHeader={false}
            />
          </div>
        ) : (
          <Arrangement
            version={version}
            songTitle={song.title}
            isOnlyVersion={versionCount <= 1}
            timeline={timeline}
            shapes={shapes}
            notation={notation}
            selected={selected}
            onSelect={setSelected}
            workspace={workspace}
            onReorder={(entryIds) =>
              void saver.run(() =>
                mutations.reorderTimeline({
                  versionId: version._id,
                  entryIds,
                }),
              )
            }
            onAdd={(name) =>
              void saver.run(async () => {
                const sectionId = await mutations.addSection({
                  versionId: version._id,
                  name,
                })
                setPendingSection(sectionId)
              })
            }
          />
        )}
      </div>
    </EditorContext.Provider>
  )
}
