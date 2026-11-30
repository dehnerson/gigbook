import type { ReactNode } from 'react'
import { Crumb } from '@/components/app/page-header'
import type { Workspace } from '@/lib/workspace'
import { m } from '@/paraglide/messages'

export function listCrumb(workspace?: Workspace) {
  return workspace ? (
    <Crumb
      key="songs"
      {...{
        to: '/$workspace/songs',
        params: { workspace: workspace.key },
      }}
    >
      {m.songs()}
    </Crumb>
  ) : (
    <Crumb
      key="library"
      {...{
        to: '/',
      }}
    >
      {m.allSongs()}
    </Crumb>
  )
}

export function songCrumbs({
  workspace,
  songId,
  title,
}: {
  workspace?: Workspace
  songId: string
  title: string
}): Array<ReactNode> {
  return [
    listCrumb(workspace),
    <Crumb
      key="song"
      {...{
        to: workspace ? '/$workspace/songs/$songId' : '/songs/$songId',
        params: workspace ? { workspace: workspace.key, songId } : { songId },
      }}
    >
      {title}
    </Crumb>,
  ]
}
