import type { Demo } from '@/types'

const fakeAuthors = {
  you: {
    pubkey: 'dc6c293fae6009e2a4880ada9cac807fb63fed7317ed5ff3e59b0209e8d30dae',
    displayName: 'You',
    avatar: 'https://i.pravatar.cc/120?img=12',
  },
  jack: {
    pubkey: '82341f882b6eabcd2ba7f1ef90aad961cf074af15b9ef44a09f9d2a8fbfbe6a2',
    displayName: 'jack',
    avatar: 'https://i.pravatar.cc/120?img=33',
  },
  fiatjaf: {
    pubkey: '3bf0c63fcb93463407af97a5e5ee64fa883d107ef9e558472c4eb9aaaefa459d',
    displayName: 'fiatjaf',
    avatar: 'https://i.pravatar.cc/120?img=58',
  },
}

const day = 24 * 60 * 60
const now = Math.floor(Date.now() / 1000)

export const FAKE_DEMOS: Demo[] = [
  {
    id: 'fake-001',
    pubkey: fakeAuthors.you.pubkey,
    authorName: fakeAuthors.you.displayName,
    authorAvatar: fakeAuthors.you.avatar,
    title: 'Nostr Photo Album — first cut',
    description:
      'Mobile app for sharing private photo albums over Nostr + Blossom. Hash trees, no central server. Works offline. #demoday',
    mediaUrl: 'https://picsum.photos/seed/photo-album/640/360',
    mediaType: 'image',
    createdAt: now - 1 * day,
    noteId: 'note1fakeyou001',
  },
  {
    id: 'fake-002',
    pubkey: fakeAuthors.you.pubkey,
    authorName: fakeAuthors.you.displayName,
    authorAvatar: fakeAuthors.you.avatar,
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
    pubkey: fakeAuthors.jack.pubkey,
    authorName: fakeAuthors.jack.displayName,
    authorAvatar: fakeAuthors.jack.avatar,
    title: 'Lightning-native checkout for podcasts',
    description:
      'A drop-in component for podcasters to accept sats per episode, with value splits to guests. #demoday',
    mediaUrl: 'https://picsum.photos/seed/lightning/640/360',
    mediaType: 'image',
    createdAt: now - 5 * day,
    noteId: 'note1fakejack001',
  },
  {
    id: 'fake-004',
    pubkey: fakeAuthors.jack.pubkey,
    authorName: fakeAuthors.jack.displayName,
    authorAvatar: fakeAuthors.jack.avatar,
    title: 'No solutions, only tradeoffs',
    description: 'A short rant on why every protocol decision is a knob, not a fix. #demoday',
    mediaUrl: 'https://picsum.photos/seed/tradeoffs/640/360',
    mediaType: 'image',
    createdAt: now - 7 * day,
    noteId: 'note1fakejack002',
  },
  {
    id: 'fake-005',
    pubkey: fakeAuthors.fiatjaf.pubkey,
    authorName: fakeAuthors.fiatjaf.displayName,
    authorAvatar: fakeAuthors.fiatjaf.avatar,
    title: 'A 200-line relay implementation',
    description:
      'Relay you can read in one sitting. SQLite backend, single binary, NIP-01 only. #demoday',
    mediaUrl: 'https://picsum.photos/seed/relay/640/360',
    mediaType: 'image',
    createdAt: now - 2 * day,
    noteId: 'note1fakefiatjaf001',
  },
  {
    id: 'fake-006',
    pubkey: fakeAuthors.fiatjaf.pubkey,
    authorName: fakeAuthors.fiatjaf.displayName,
    authorAvatar: fakeAuthors.fiatjaf.avatar,
    title: 'NIP-XX draft: simple zap splits',
    description:
      'Proposing a new tag format that makes value splits easier for clients to parse. Looking for feedback. #demoday',
    mediaUrl: 'https://picsum.photos/seed/zaps/640/360',
    mediaType: 'image',
    createdAt: now - 10 * day,
    noteId: 'note1fakefiatjaf002',
  },
]
