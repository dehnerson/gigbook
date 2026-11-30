import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation } from 'convex/react'
import { LogInIcon, RadioIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { api } from '../../../../../convex/_generated/api'
import { HomeCaption } from '@/components/app/context-mark'
import { PageHeader } from '@/components/app/page-header'
import { Button } from '@/components/ui/button'
import { messageFor } from '@/lib/errors'
import { useWorkspace } from '@/lib/workspace'
import { m } from '@/paraglide/messages'

export const Route = createFileRoute('/_authed/$workspace/jam/')({
  component: JamLobby,
})

const CODE_LENGTH = 6

function JamLobby() {
  const { current } = useWorkspace()
  const create = useMutation(api.jam.create)
  const join = useMutation(api.jam.join)
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'start' | 'join' | null>(null)

  const enter = (room: { code: string }) =>
    navigate({ to: '/jam/$code', params: { code: room.code } })
  const fail = (error: unknown) => toast.error(messageFor(error))

  return (
    <div>
      <PageHeader title={m.jam()} subtitle={m.jamHint()} />
      <div className="grid min-w-0 gap-5 md:grid-cols-2">
        <section className="stage-glow relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-3xl border bg-card p-5 sm:gap-6 sm:p-9">
          <div className="flex items-center gap-3 sm:items-start">
            <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30 sm:size-14">
              <RadioIcon className="size-5 sm:size-7" />
            </div>
            <div className="min-w-0 space-y-1 sm:space-y-2">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {m.startJam()}
              </h2>
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <HomeCaption />
              </span>
            </div>
          </div>
          <Button
            size="lg"
            className="mt-auto w-full sm:w-fit"
            isDisabled={busy !== null}
            onPress={() => {
              setBusy('start')
              create({ bandId: current.bandId })
                .then(enter)
                .catch(fail)
                .finally(() => setBusy(null))
            }}
          >
            <RadioIcon />
            {m.startJam()}
          </Button>
        </section>

        <section className="flex min-w-0 flex-col gap-4 rounded-3xl border bg-card p-5 sm:gap-6 sm:p-9">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-muted text-foreground ring-1 ring-border sm:size-14">
              <LogInIcon className="size-5 sm:size-7" />
            </div>
            <div className="min-w-0 space-y-1 sm:space-y-2">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {m.joinJam()}
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                {m.joinJamHint()}
              </p>
            </div>
          </div>
          <form
            className="mt-auto flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              if (code.length < CODE_LENGTH) return
              setBusy('join')
              join({ code })
                .then(enter)
                .catch(fail)
                .finally(() => setBusy(null))
            }}
          >
            <input
              aria-label={m.code()}
              value={code}
              placeholder="ABC123"
              size={CODE_LENGTH}
              maxLength={CODE_LENGTH}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              onChange={(event) =>
                setCode(
                  event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, '')
                    .slice(0, CODE_LENGTH),
                )
              }
              className="h-14 w-full min-w-0 flex-1 rounded-xl border border-input bg-input/30 px-4 text-center font-mono text-2xl font-semibold tracking-[0.3em] uppercase outline-none placeholder:text-muted-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:tracking-[0.4em]"
            />
            <Button
              type="submit"
              size="lg"
              variant="secondary"
              className="h-14"
              isDisabled={busy !== null || code.length < CODE_LENGTH}
            >
              {m.join()}
            </Button>
          </form>
        </section>
      </div>
    </div>
  )
}
