import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import type * as React from 'react'
import { m } from '@/paraglide/messages'
import { Chip, Monogram } from './chip'
import type { Workspace } from '@/lib/workspace'

export type SongSummary = {
  _id: string
  title: string
  subTitle?: string
  bandId?: string
  bandName?: string
}

function performerNames(artists: Array<string | undefined>) {
  return [
    ...new Set(
      artists.flatMap((artist) => {
        const name = artist?.trim()
        return name ? [name] : []
      }),
    ),
  ]
}

export function SongRow({
  song,
  performers,
  versionCount,
  trailing,
  workspace,
}: {
  song: SongSummary
  performers?: Array<string>
  versionCount?: number
  trailing?: React.ReactNode
  workspace: Workspace | undefined
}) {
  const subtitle = song.subTitle?.trim()

  return (
    <li className="group relative flex items-center gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-card">
      <Monogram text={song.title} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            {...{
              to: workspace ? '/$workspace/songs/$songId' : '/songs/$songId',
              params: workspace
                ? { workspace: workspace.key, songId: song._id }
                : { songId: song._id },
            }}
            className="truncate font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {song.title}
          </Link>
        </div>
        {subtitle || performers ? (
          <p className="truncate text-sm text-muted-foreground">
            {subtitle}
            {subtitle && performers ? ' · ' : null}
            <span>{performerNames(performers ?? []).join(', ')}</span>
          </p>
        ) : null}
      </div>
      <div className="hidden items-center gap-1.5 sm:flex">
        {versionCount !== undefined ? (
          <Chip>{m.versionCount({ count: String(versionCount) })}</Chip>
        ) : null}
      </div>
      {trailing ? (
        <div className="relative z-10 flex items-center gap-1">{trailing}</div>
      ) : (
        <ChevronRightIcon className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      )}
    </li>
  )
}
