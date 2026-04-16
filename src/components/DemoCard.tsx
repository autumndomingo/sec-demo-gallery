import type { Demo } from '@/types'

function formatRelativeTime(unixSeconds: number): string {
  const diffSec = Math.floor(Date.now() / 1000) - unixSeconds
  const day = 24 * 60 * 60
  if (diffSec < 60) return 'just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < day) return `${Math.floor(diffSec / 3600)}h ago`
  return `${Math.floor(diffSec / day)}d ago`
}

export function DemoCard({ demo }: { demo: Demo }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
      {demo.mediaUrl && demo.mediaType === 'image' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={demo.mediaUrl}
          alt={demo.title}
          className="aspect-video w-full object-cover"
        />
      )}
      {demo.mediaUrl && demo.mediaType === 'video' && (
        <video
          src={demo.mediaUrl}
          controls
          className="aspect-video w-full bg-black object-cover"
        />
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          {demo.authorAvatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={demo.authorAvatar}
              alt={demo.authorName}
              className="h-9 w-9 rounded-full object-cover"
            />
          )}
          <div className="flex flex-col">
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {demo.authorName}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {formatRelativeTime(demo.createdAt)}
            </span>
          </div>
        </div>

        <h2 className="text-lg font-semibold leading-tight text-zinc-900 dark:text-zinc-50">
          {demo.title}
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {demo.description}
        </p>

        <div className="mt-auto pt-2">
          <a
            href={`https://njump.me/${demo.noteId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-purple-600 hover:underline dark:text-purple-400"
          >
            View on Nostr →
          </a>
        </div>
      </div>
    </article>
  )
}
