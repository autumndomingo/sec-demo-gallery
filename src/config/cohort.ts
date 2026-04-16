// Active cohort window. Demo posts made outside this range are filtered out
// at the relay level (Nostr "since" / "until" filter parameters).
//
// Update these two ISO dates when a new cohort begins.
export const COHORT_START_ISO = '2026-03-30T00:00:00Z'
export const COHORT_END_ISO = '2026-04-20T23:59:59Z'

export const COHORT_START_TIMESTAMP = Math.floor(
  new Date(COHORT_START_ISO).getTime() / 1000,
)
export const COHORT_END_TIMESTAMP = Math.floor(
  new Date(COHORT_END_ISO).getTime() / 1000,
)

// Human-friendly labels for the page header.
export const COHORT_START_LABEL = new Date(COHORT_START_ISO).toLocaleDateString(
  'en-US',
  { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' },
)
export const COHORT_END_LABEL = new Date(COHORT_END_ISO).toLocaleDateString(
  'en-US',
  { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' },
)
