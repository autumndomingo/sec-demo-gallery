export interface Curator {
  label: string
  npub: string
  pubkey: string
}

export const CURATORS: Curator[] = [
  {
    label: 'dergigi',
    npub: 'npub1dergggklka99wwrs92yz8wdjs952h2ux2ha2ed598ngwu9w7a6fsh9xzpc',
    pubkey: '6e468422dfb74a5738702a8823b9b28168abab8655faacb6853cd0ee15deee93',
  },
  {
    label: 'curator-2',
    npub: 'npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm',
    pubkey: 'd60bdad03468f5f8c85b1b10db977e310a5aafab33750dfadb37488b02bfc8d7',
  },
]

export const CURATOR_PUBKEYS = CURATORS.map((c) => c.pubkey)

export const COHORT_D_TAGS = Array.from(
  { length: 50 },
  (_, i) => `sec${String(i + 1).padStart(2, '0')}`,
)
