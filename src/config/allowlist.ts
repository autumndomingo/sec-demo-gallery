export interface AllowedParticipant {
  npub: string
  pubkey: string
  displayName: string
}

export const ALLOWED_PARTICIPANTS: AllowedParticipant[] = [
  {
    npub: 'npub1m3kzj0awvqy79fygptdfetyq07mrlmtnzlk4lul9nvpqn6xnpkhq3ryww3',
    pubkey: 'dc6c293fae6009e2a4880ada9cac807fb63fed7317ed5ff3e59b0209e8d30dae',
    displayName: 'You',
  },
  {
    npub: 'npub1sg6plzptd64u62a878hep2kev88swjh3tw00gjsfl8f237lmu63q0uf63m',
    pubkey: '82341f882b6eabcd2ba7f1ef90aad961cf074af15b9ef44a09f9d2a8fbfbe6a2',
    displayName: 'jack',
  },
  {
    npub: 'npub180cvv07tjdrrgpa0j7j7tmnyl2yr6yr7l8j4s3evf6u64th6gkwsyjh6w6',
    pubkey: '3bf0c63fcb93463407af97a5e5ee64fa883d107ef9e558472c4eb9aaaefa459d',
    displayName: 'fiatjaf',
  },
]

export const ALLOWED_PUBKEYS = ALLOWED_PARTICIPANTS.map((p) => p.pubkey)
