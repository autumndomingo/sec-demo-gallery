export const STATIC_HASHTAGS = ['sovengdemo', 'demoday', 'nosolutions', 'soveng']

export const COHORT_HASHTAGS = Array.from(
  { length: 50 },
  (_, i) => `sec${String(i + 1).padStart(2, '0')}`,
)

export const ALL_HASHTAGS = [...STATIC_HASHTAGS, ...COHORT_HASHTAGS]

const COHORT_HASHTAG_PATTERN = /^sec\d+$/

export function isAllowedHashtag(tag: string): boolean {
  const lower = tag.toLowerCase()
  return STATIC_HASHTAGS.includes(lower) || COHORT_HASHTAG_PATTERN.test(lower)
}
