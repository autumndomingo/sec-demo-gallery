import { nip19 } from 'nostr-tools'
import { DemoCard } from '@/components/DemoCard'
import { FAKE_DEMOS } from '@/lib/fakeData'
import { HASHTAGS } from '@/config/hashtags'
import { CURATORS } from '@/config/curators'
import { COHORT_START_LABEL, COHORT_END_LABEL } from '@/config/cohort'
import { nostrService } from '@/services/nostr/NostrService'
import type { Demo } from '@/types'

type SearchParams = Promise<{ fake?: string }>

export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { fake } = await searchParams
  const useFake = fake === '1'

  let demos: Demo[]
  let dataSource: 'fake' | 'nostr'
  let allowlistSource: 'nostr' | 'fallback' = 'nostr'
  let allowlistSize = 0
  let cohortListCount = 0

  if (useFake) {
    dataSource = 'fake'
    demos = FAKE_DEMOS
  } else {
    dataSource = 'nostr'
    const allowlist = await nostrService.getCohortAllowlist()
    allowlistSource = allowlist.source
    allowlistSize = allowlist.pubkeys.length
    cohortListCount = allowlist.cohortListCount

    const events = await nostrService.getDemoEvents(allowlist.pubkeys)
    const uniquePubkeys = Array.from(new Set(events.map((e) => e.pubkey)))
    const profiles = await nostrService.getProfiles(uniquePubkeys)

    demos = events.map((e) => {
      const videoUrl = nostrService.extractVideoUrl(e)
      const imageUrl = nostrService.extractImage(e)
      const profile = profiles.get(e.pubkey)
      let noteId = e.id
      try {
        noteId = nip19.noteEncode(e.id)
      } catch {
        // keep raw hex if encoding fails
      }
      return {
        id: e.id,
        pubkey: e.pubkey,
        authorName:
          profile?.displayName ||
          profile?.name ||
          `${e.pubkey.slice(0, 8)}…${e.pubkey.slice(-4)}`,
        authorAvatar: profile?.picture || profile?.image,
        title: nostrService.extractTitle(e),
        description: e.content,
        mediaUrl: videoUrl || imageUrl,
        mediaType: videoUrl ? 'video' : imageUrl ? 'image' : undefined,
        createdAt: e.created_at || 0,
        noteId,
      }
    })
  }

  demos = [...demos].sort((a, b) => b.createdAt - a.createdAt)

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-600 dark:text-purple-400">
            Sovereign Engineering
          </p>
          <h1 className="mt-2 text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-zinc-50">
            Demo Gallery
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
            Live feed of demos from cohort participants posted between{' '}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {COHORT_START_LABEL}
            </strong>{' '}
            and{' '}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {COHORT_END_LABEL}
            </strong>
            . Posts are pulled directly from Nostr — no uploads, no database.
            Tag your demo with this hashtag on Nostr during the window to
            appear here:
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {HASHTAGS.map((t) => (
              <span
                key={t}
                className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
              >
                #{t}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
            Showing {demos.length} demos · watching #{HASHTAGS[0]} ·{' '}
            {dataSource === 'fake' ? (
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                FAKE DATA (?fake=1)
              </span>
            ) : (
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                LIVE NOSTR
              </span>
            )}
          </p>
          <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
            Allowlist curated by{' '}
            {CURATORS.map((c, i) => (
              <span key={c.pubkey}>
                {i > 0 && ' + '}
                <a
                  href={`https://njump.me/${c.npub}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-zinc-600 hover:underline dark:text-zinc-400"
                >
                  {c.label}
                </a>
              </span>
            ))}
            {' · '}
            cohort lists: kind:30000 with d-tags{' '}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
              sec01
            </code>
            –
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
              sec50
            </code>
          </p>
        </div>
      </header>

      {dataSource === 'nostr' && allowlistSource === 'fallback' && (
        <div className="border-b border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30">
          <div className="mx-auto max-w-6xl px-6 py-3 text-xs text-amber-800 dark:text-amber-300">
            <strong>Heads up:</strong> using the hardcoded cohort fallback
            ({allowlistSize} participants). No curator has published a
            kind:30000 list yet. The page will switch to the live list
            automatically once one of the curators publishes it.
          </div>
        </div>
      )}

      {dataSource === 'nostr' && allowlistSource === 'nostr' && (
        <div className="border-b border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="mx-auto max-w-6xl px-6 py-3 text-xs text-emerald-800 dark:text-emerald-300">
            Allowlist sourced from {cohortListCount} curator-published
            kind:30000 list{cohortListCount === 1 ? '' : 's'} ·{' '}
            {allowlistSize} approved participant
            {allowlistSize === 1 ? '' : 's'}.
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-6 py-10">
        {demos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
              No demos yet.
            </p>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Post a kind:1 note from an approved npub with #{HASHTAGS[0]} and
              reload this page.
            </p>
            <p className="mt-4 text-xs text-zinc-400 dark:text-zinc-500">
              Want to see what the page looks like with sample data?{' '}
              <a
                href="/?fake=1"
                className="text-purple-600 hover:underline dark:text-purple-400"
              >
                View fake data
              </a>
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {demos.map((demo) => (
              <DemoCard key={demo.id} demo={demo} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
