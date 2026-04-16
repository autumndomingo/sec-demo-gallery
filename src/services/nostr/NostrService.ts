import NDK from '@nostr-dev-kit/ndk'
import type {
  NDKCacheAdapter,
  NDKEvent,
  NDKEventId,
  NDKFilter,
  NDKRelay,
  NDKSubscription,
} from '@nostr-dev-kit/ndk'
import { HASHTAGS } from '@/config/hashtags'
import { ALLOWED_PUBKEYS } from '@/config/allowlist'
import { CURATOR_PUBKEYS, COHORT_D_TAGS } from '@/config/curators'
import {
  COHORT_START_TIMESTAMP,
  COHORT_END_TIMESTAMP,
} from '@/config/cohort'

export interface CohortAllowlistResult {
  pubkeys: string[]
  source: 'nostr' | 'fallback'
  cohortListCount: number
}

export interface NostrProfile {
  name?: string
  displayName?: string
  about?: string
  picture?: string
  image?: string
  banner?: string
  nip05?: string
  lud16?: string
}

class InMemoryCacheAdapter implements NDKCacheAdapter {
  locking = false
  ready = true
  private cache = new Map<string, NDKEvent[]>()

  query(_subscription: NDKSubscription): NDKEvent[] {
    return []
  }

  async setEvent(
    event: NDKEvent,
    _filters: NDKFilter[],
    _relay?: NDKRelay,
  ): Promise<void> {
    const key = event.id
    if (!this.cache.has(key)) {
      this.cache.set(key, [event])
    }
  }

  async deleteEventIds(eventIds: NDKEventId[]): Promise<void> {
    for (const eventId of eventIds) {
      this.cache.delete(eventId)
    }
  }
}

const DEFAULT_RELAYS = [
  'wss://relay.nostr.band',
  'wss://relay.damus.io',
  'wss://wot.dergigi.com',
  'wss://wot.utxo.one',
]

export class NostrService {
  private ndk: NDK | null = null

  async initialize(): Promise<void> {
    if (this.ndk) return

    const isServer = typeof window === 'undefined'
    const cacheAdapter = isServer ? new InMemoryCacheAdapter() : undefined

    if (isServer) {
      interface GlobalWithStorage extends Omit<typeof globalThis, 'localStorage'> {
        localStorage?: Storage
      }
      const g = globalThis as GlobalWithStorage
      const needsShim =
        !g.localStorage || typeof g.localStorage.getItem !== 'function'
      if (needsShim) {
        const store = new Map<string, string>()
        g.localStorage = {
          getItem(key: string): string | null {
            return store.has(key) ? store.get(key)! : null
          },
          setItem(key: string, value: string): void {
            store.set(key, String(value))
          },
          removeItem(key: string): void {
            store.delete(key)
          },
          clear(): void {
            store.clear()
          },
          key(index: number): string | null {
            return Array.from(store.keys())[index] ?? null
          },
          get length(): number {
            return store.size
          },
        }
      }
    }

    this.ndk = new NDK({
      explicitRelayUrls: DEFAULT_RELAYS,
      cacheAdapter,
    })
    await this.ndk.connect()
  }

  isReady(): boolean {
    return this.ndk !== null
  }

  extractTitle(event: NDKEvent): string {
    const titleTag = event.tags.find((tag) => tag[0] === 'title')
    if (titleTag) return titleTag[1]
    const firstLine = event.content.split('\n')[0].trim()
    return firstLine.length > 140
      ? `${firstLine.substring(0, 137)}...`
      : firstLine || '(untitled demo)'
  }

  extractImage(event: NDKEvent): string | undefined {
    const imageTag = event.tags.find((tag) => tag[0] === 'image')
    if (imageTag) return imageTag[1]
    const m = event.content.match(
      /(https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp))/i,
    )
    return m?.[0]
  }

  extractVideoUrl(event: NDKEvent): string | undefined {
    const m = event.content.match(/(https?:\/\/[^\s]+\.(?:mp4|webm|mov))/i)
    return m?.[0]
  }

  async getProfiles(pubkeys: string[]): Promise<Map<string, NostrProfile>> {
    await this.initialize()
    const results = new Map<string, NostrProfile>()
    if (!this.ndk || pubkeys.length === 0) return results

    await Promise.all(
      pubkeys.map(async (pubkey) => {
        try {
          const user = this.ndk!.getUser({ pubkey })
          const profile = await user.fetchProfile()
          if (profile) {
            results.set(pubkey, profile as NostrProfile)
          }
        } catch (err) {
          console.error(
            `[NostrService] Profile fetch failed for ${pubkey.slice(0, 8)}…:`,
            err,
          )
        }
      }),
    )

    console.log(
      `[NostrService] Fetched ${results.size}/${pubkeys.length} profiles`,
    )
    return results
  }

  async getCohortAllowlist(): Promise<CohortAllowlistResult> {
    const fallback: CohortAllowlistResult = {
      pubkeys: ALLOWED_PUBKEYS,
      source: 'fallback',
      cohortListCount: 0,
    }

    await this.initialize()
    if (!this.ndk) return fallback

    const filter: NDKFilter = {
      kinds: [30000],
      authors: CURATOR_PUBKEYS,
      '#d': COHORT_D_TAGS,
    }

    console.log('[NostrService] Fetching cohort lists:', {
      curatorCount: CURATOR_PUBKEYS.length,
      dTagCount: COHORT_D_TAGS.length,
    })

    try {
      const events = Array.from(await this.ndk.fetchEvents(filter))

      if (events.length === 0) {
        console.log(
          `[NostrService] No cohort lists published yet — using hardcoded fallback (${ALLOWED_PUBKEYS.length} pubkeys)`,
        )
        return fallback
      }

      const pubkeySet = new Set<string>()
      events.forEach((e) => {
        const dTag = e.tags.find((t) => t[0] === 'd')?.[1] ?? '?'
        const pTags = e.tags.filter((t) => t[0] === 'p' && t[1])
        console.log(
          `  - "${dTag}" list by ${e.pubkey.slice(0, 8)}…: ${pTags.length} pubkeys`,
        )
        pTags.forEach((t) => pubkeySet.add(t[1]))
      })

      const pubkeys = Array.from(pubkeySet)
      console.log(
        `[NostrService] Cohort allowlist union: ${pubkeys.length} unique pubkeys from ${events.length} list(s)`,
      )
      return {
        pubkeys,
        source: 'nostr',
        cohortListCount: events.length,
      }
    } catch (err) {
      console.error(
        '[NostrService] Cohort list fetch failed — using hardcoded fallback:',
        err,
      )
      return fallback
    }
  }

  async getDemoEvents(
    pubkeys: string[],
    hashtags: string[] = HASHTAGS,
  ): Promise<NDKEvent[]> {
    await this.initialize()
    if (!this.ndk) return []

    if (pubkeys.length === 0) {
      console.log('[NostrService] Allowlist is empty — skipping demo fetch')
      return []
    }

    const authors = pubkeys

    const filter: NDKFilter = {
      kinds: [1],
      '#t': hashtags,
      authors,
      since: COHORT_START_TIMESTAMP,
      until: COHORT_END_TIMESTAMP,
      limit: 200,
    }

    console.log('[NostrService] Fetching with filter:', {
      kinds: filter.kinds,
      hashtagCount: hashtags.length,
      authorCount: authors.length,
      since: new Date(COHORT_START_TIMESTAMP * 1000).toISOString(),
      until: new Date(COHORT_END_TIMESTAMP * 1000).toISOString(),
    })

    try {
      const events = await this.ndk.fetchEvents(filter)
      const arr = Array.from(events)
      console.log(`[NostrService] Got ${arr.length} events back from relays`)
      arr.forEach((e) =>
        console.log(
          `  - ${e.id.slice(0, 12)}… by ${e.pubkey.slice(0, 12)}… "${e.content.split('\n')[0].slice(0, 60)}"`,
        ),
      )
      return arr
    } catch (err) {
      console.error('[NostrService] Fetch failed:', err)
      return []
    }
  }
}

export const nostrService = new NostrService()
