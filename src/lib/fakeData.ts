import type { Demo } from '@/types'
import { ALLOWED_PARTICIPANTS } from '@/config/allowlist'

const [you, jack, fiatjaf] = ALLOWED_PARTICIPANTS

const day = 24 * 60 * 60
const now = Math.floor(Date.now() / 1000)

export const FAKE_DEMOS: Demo[] = [
  {
    id: 'fake-001',
    pubkey: you.pubkey,
    authorName: you.displayName,
    authorAvatar: 'https://i.pravatar.cc/120?img=12',
    title: 'Nostr Photo Album — first cut',
    description:
      'Mobile app for sharing private photo albums over Nostr + Blossom. Hash trees, no central server. Works offline. #sovengdemo #sec05',
    mediaUrl: 'https://picsum.photos/seed/photo-album/640/360',
    mediaType: 'image',
    createdAt: now - 1 * day,
    noteId: 'note1fakeyou001',
  },
  {
    id: 'fake-002',
    pubkey: you.pubkey,
    authorName: you.displayName,
    authorAvatar: 'https://i.pravatar.cc/120?img=12',
    title: 'Shared albums working end-to-end',
    description:
      'Today I got the merkle tree sync flowing between two phones. Demo video below. #demoday',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    mediaType: 'video',
    createdAt: now - 3 * day,
    noteId: 'note1fakeyou002',
  },
  {
    id: 'fake-003',
    pubkey: jack.pubkey,
    authorName: jack.displayName,
    authorAvatar: 'https://i.pravatar.cc/120?img=33',
    title: 'Lightning-native checkout for podcasts',
    description:
      'A drop-in component for podcasters to accept sats per episode, with value splits to guests. #soveng #sec04',
    mediaUrl: 'https://picsum.photos/seed/lightning/640/360',
    mediaType: 'image',
    createdAt: now - 5 * day,
    noteId: 'note1fakejack001',
  },
  {
    id: 'fake-004',
    pubkey: jack.pubkey,
    authorName: jack.displayName,
    authorAvatar: 'https://i.pravatar.cc/120?img=33',
    title: 'No solutions, only tradeoffs',
    description:
      'A short rant on why every protocol decision is a knob, not a fix. #nosolutions',
    mediaUrl: 'https://picsum.photos/seed/tradeoffs/640/360',
    mediaType: 'image',
    createdAt: now - 7 * day,
    noteId: 'note1fakejack002',
  },
  {
    id: 'fake-005',
    pubkey: fiatjaf.pubkey,
    authorName: fiatjaf.displayName,
    authorAvatar: 'https://i.pravatar.cc/120?img=58',
    title: 'A 200-line relay implementation',
    description:
      'Relay you can read in one sitting. SQLite backend, single binary, NIP-01 only. #sovengdemo #sec05',
    mediaUrl: 'https://picsum.photos/seed/relay/640/360',
    mediaType: 'image',
    createdAt: now - 2 * day,
    noteId: 'note1fakefiatjaf001',
  },
  {
    id: 'fake-006',
    pubkey: fiatjaf.pubkey,
    authorName: fiatjaf.displayName,
    authorAvatar: 'https://i.pravatar.cc/120?img=58',
    title: 'NIP-XX draft: simple zap splits',
    description:
      'Proposing a new tag format that makes value splits easier for clients to parse. Looking for feedback. #demoday #soveng',
    mediaUrl: 'https://picsum.photos/seed/zaps/640/360',
    mediaType: 'image',
    createdAt: now - 10 * day,
    noteId: 'note1fakefiatjaf002',
  },
]
