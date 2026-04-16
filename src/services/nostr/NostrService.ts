import { RelayPool } from 'applesauce-relay'
import { completeOnEose } from 'applesauce-relay/operators'
import { lastValueFrom, toArray } from 'rxjs'
import type { Filter, NostrEvent } from 'nostr-tools'
import WebSocket from 'ws'
import { HASHTAGS } from '@/config/hashtags'
import { ALLOWED_PUBKEYS } from '@/config/allowlist'
import { CURATOR_PUBKEYS, COHORT_D_TAGS } from '@/config/curators'
import {
  COHORT_START_TIMESTAMP,
  COHORT_END_TIMESTAMP,
} from '@/config/cohort'

export interface NostrProfile {
  name?: string
  displayName?: string
  display_name?: string
  about?: string
  picture?: string
  image?: string
  banner?: string
  nip05?: string
  lud16?: string
}

export interface CohortAllowlistResult {
  pubkeys: string[]
  source: 'nostr' | 'fallback'
  cohortListCount: number
}

// Curated set of free, generally-reliable relays. Different Nostr clients
// publish to different relays by default (Primal → relay.primal.net,
// Damus → relay.damus.io, Amethyst → nos.lol, etc.), so a wide net catches
// posts regardless of which client a participant uses. Paid/auth-required
// relays are excluded — they'd hang or error our SSR fetch.
//
// Slow or dead relays don't slow us down: all queries run in parallel inside
// one REQ, capped by the eoseTimeout below.
const DEFAULT_RELAYS = [
  'wss://relay.nostr.band',
  'wss://relay.damus.io',
  'wss://nos.lol',
  'wss://relay.primal.net',
  'wss://relay.snort.social',
  'wss://offchain.pub',
  'wss://nostr.mom',
  'wss://purplerelay.com',
  'wss://relay.nostrify.io',
  'wss://nostr.bitcoiner.social',
  'wss://nostr.fmt.wiz.biz',
  'wss://relay.nostr.bg',
]

export class NostrService {
  private pool: RelayPool

  constructor() {
    // Server-side Node has no global WebSocket; inject the `ws` package.
    // Cast: `ws` is type-compatible at runtime but its constructor signature
    // differs slightly from the browser WebSocket type.
    this.pool = new RelayPool({
      WebSocket: WebSocket as unknown as typeof globalThis.WebSocket,
      // Default EOSE timeout is 10s. With our single combined REQ, this
      // is the per-relay floor for page load. 1.2s is enough for healthy
      // relays to confirm "no more events" while keeping pages snappy.
      eoseTimeout: 1200,
    })
  }

  private async fetchEvents(filters: Filter | Filter[]): Promise<NostrEvent[]> {
    try {
      return await lastValueFrom(
        this.pool
          .req(DEFAULT_RELAYS, filters)
          .pipe(completeOnEose(), toArray()),
      )
    } catch (err) {
      console.error('[NostrService] fetchEvents threw:', err)
      return []
    }
  }

  /**
   * Single-round-trip fetch: gets cohort lists, demo events, and profiles
   * in ONE Nostr REQ message. Relays process all three filters in parallel
   * and send one EOSE when done.
   *
   * Trade-off: profiles are pre-fetched for the hardcoded fallback pubkeys.
   * If a curator-published cohort list contains pubkeys not in the fallback,
   * those people's demos still appear (we receive them) but their profile
   * names won't (we didn't pre-fetch). Acceptable since the fallback IS the
   * cohort while no Nostr list exists.
   */
  async fetchPageData(): Promise<{
    allowlistPubkeys: string[]
    allowlistSource: 'nostr' | 'fallback'
    cohortListCount: number
    demos: NostrEvent[]
    profiles: Map<string, NostrProfile>
  }> {
    const filters: Filter[] = [
      {
        kinds: [30000],
        authors: CURATOR_PUBKEYS,
        '#d': COHORT_D_TAGS,
      },
      {
        kinds: [1],
        authors: ALLOWED_PUBKEYS,
        '#t': HASHTAGS,
        since: COHORT_START_TIMESTAMP,
        until: COHORT_END_TIMESTAMP,
        limit: 200,
      },
      {
        kinds: [0],
        authors: ALLOWED_PUBKEYS,
      },
    ]

    console.log('[NostrService] Combined REQ — 3 filters in one round trip')

    const events = await this.fetchEvents(filters)

    // Bucket by kind
    const cohortListEvents = events.filter((e) => e.kind === 30000)
    const demoEventsRaw = events.filter((e) => e.kind === 1)
    const profileEvents = events.filter((e) => e.kind === 0)

    // Resolve allowlist
    let allowlistPubkeys: string[] = ALLOWED_PUBKEYS
    let allowlistSource: 'nostr' | 'fallback' = 'fallback'
    if (cohortListEvents.length > 0) {
      const set = new Set<string>()
      cohortListEvents.forEach((e) => {
        e.tags
          .filter((t) => t[0] === 'p' && t[1])
          .forEach((t) => set.add(t[1]))
      })
      if (set.size > 0) {
        allowlistPubkeys = Array.from(set)
        allowlistSource = 'nostr'
      }
    }

    // Filter demos to the resolved allowlist (in case cohort list differs)
    const allowlistSet = new Set(allowlistPubkeys)
    const demoMap = new Map<string, NostrEvent>()
    for (const e of demoEventsRaw) {
      if (allowlistSet.has(e.pubkey) && !demoMap.has(e.id))
        demoMap.set(e.id, e)
    }
    const demos = Array.from(demoMap.values())

    // Build profile map (latest kind:0 per pubkey)
    const latestProfile = new Map<string, NostrEvent>()
    for (const e of profileEvents) {
      const prev = latestProfile.get(e.pubkey)
      if (!prev || e.created_at > prev.created_at)
        latestProfile.set(e.pubkey, e)
    }
    const profiles = new Map<string, NostrProfile>()
    for (const [pubkey, event] of latestProfile) {
      try {
        profiles.set(pubkey, JSON.parse(event.content) as NostrProfile)
      } catch {
        // ignore malformed profile JSON
      }
    }

    console.log(
      `[NostrService] Bucketed: ${cohortListEvents.length} cohort lists, ${demos.length} demos, ${profiles.size} profiles`,
    )

    return {
      allowlistPubkeys,
      allowlistSource,
      cohortListCount: cohortListEvents.length,
      demos,
      profiles,
    }
  }

  async getCohortAllowlist(): Promise<CohortAllowlistResult> {
    const fallback: CohortAllowlistResult = {
      pubkeys: ALLOWED_PUBKEYS,
      source: 'fallback',
      cohortListCount: 0,
    }

    const filter: Filter = {
      kinds: [30000],
      authors: CURATOR_PUBKEYS,
      '#d': COHORT_D_TAGS,
    }

    console.log('[NostrService] Fetching cohort lists:', {
      curatorCount: CURATOR_PUBKEYS.length,
      dTagCount: COHORT_D_TAGS.length,
    })

    const events = await this.fetchEvents(filter)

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
  }

  async getDemoEvents(
    pubkeys: string[],
    hashtags: string[] = HASHTAGS,
  ): Promise<NostrEvent[]> {
    if (pubkeys.length === 0) {
      console.log('[NostrService] Allowlist is empty — skipping demo fetch')
      return []
    }

    const filter: Filter = {
      kinds: [1],
      '#t': hashtags,
      authors: pubkeys,
      since: COHORT_START_TIMESTAMP,
      until: COHORT_END_TIMESTAMP,
      limit: 200,
    }

    console.log('[NostrService] Fetching with filter:', {
      kinds: filter.kinds,
      hashtagCount: hashtags.length,
      authorCount: pubkeys.length,
      since: new Date(COHORT_START_TIMESTAMP * 1000).toISOString(),
      until: new Date(COHORT_END_TIMESTAMP * 1000).toISOString(),
    })

    const events = await this.fetchEvents(filter)

    // Dedupe by event id (multiple relays may return the same event)
    const dedupedMap = new Map<string, NostrEvent>()
    for (const e of events) {
      if (!dedupedMap.has(e.id)) dedupedMap.set(e.id, e)
    }
    const deduped = Array.from(dedupedMap.values())

    console.log(
      `[NostrService] Got ${deduped.length} unique events (${events.length} before dedup)`,
    )
    deduped.forEach((e) =>
      console.log(
        `  - ${e.id.slice(0, 12)}… by ${e.pubkey.slice(0, 12)}… "${e.content.split('\n')[0].slice(0, 60)}"`,
      ),
    )
    return deduped
  }

  async getProfiles(pubkeys: string[]): Promise<Map<string, NostrProfile>> {
    const results = new Map<string, NostrProfile>()
    if (pubkeys.length === 0) return results

    const filter: Filter = {
      kinds: [0],
      authors: pubkeys,
    }

    const events = await this.fetchEvents(filter)

    // Pick the latest kind:0 per pubkey (newer events replace older)
    const latest = new Map<string, NostrEvent>()
    for (const e of events) {
      const prev = latest.get(e.pubkey)
      if (!prev || e.created_at > prev.created_at) latest.set(e.pubkey, e)
    }

    for (const [pubkey, event] of latest) {
      try {
        const profile = JSON.parse(event.content) as NostrProfile
        results.set(pubkey, profile)
      } catch {
        // ignore malformed profile JSON
      }
    }

    console.log(
      `[NostrService] Fetched ${results.size}/${pubkeys.length} profiles`,
    )
    return results
  }

  extractTitle(event: NostrEvent): string {
    const titleTag = event.tags.find((tag) => tag[0] === 'title')
    if (titleTag) return titleTag[1]
    const firstLine = event.content.split('\n')[0].trim()
    return firstLine.length > 140
      ? `${firstLine.substring(0, 137)}...`
      : firstLine || '(untitled demo)'
  }

  extractImage(event: NostrEvent): string | undefined {
    const imageTag = event.tags.find((tag) => tag[0] === 'image')
    if (imageTag) return imageTag[1]
    const m = event.content.match(
      /(https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp))/i,
    )
    return m?.[0]
  }

  extractVideoUrl(event: NostrEvent): string | undefined {
    const m = event.content.match(/(https?:\/\/[^\s]+\.(?:mp4|webm|mov))/i)
    return m?.[0]
  }
}

export const nostrService = new NostrService()
