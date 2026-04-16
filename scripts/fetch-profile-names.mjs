// Fetches kind:0 profile events for every npub in ALLOWED_PARTICIPANTS,
// extracts display names, and prints a populated TypeScript array to stdout.
// Pipe the output into src/config/allowlist.ts when adding/refreshing names.
//
// Usage: node scripts/fetch-profile-names.mjs

import { SimplePool, nip19 } from 'nostr-tools'
import { useWebSocketImplementation } from 'nostr-tools/relay'
import WebSocket from 'ws'
useWebSocketImplementation(WebSocket)

const NPUBS = [
  'npub1m3kzj0awvqy79fygptdfetyq07mrlmtnzlk4lul9nvpqn6xnpkhq3ryww3',
  'npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm',
  'npub1dergggklka99wwrs92yz8wdjs952h2ux2ha2ed598ngwu9w7a6fsh9xzpc',
  'npub1c03rad0rwmk4sjtn5mswlk4cu0v3rhndakzczy9pyjpv50dk2wdqnysgwx',
  'npub1hw6amg8p24ne08c9gdq8hhpqx0t0pwanpae9z25crn7m9uy7yarse465gr',
  'npub175aemydge5thld9peuyp5xmdtp6e5wq77ys203dp3s88pjhgpxpsvgkemm',
  'npub15ymzglvv4alrp06q85eqqmawegxf688v0gtqwhjpgtp0a4k2mesqshkwwx',
  'npub1gzuushllat7pet0ccv9yuhygvc8ldeyhrgxuwg744dn5khnpk3gs3ea5ds',
  'npub1zc6ts76lel22d38l9uk7zazsen8yd7dtuzcz5uv8d3vkast9hlks4725sl',
  'npub1r7psmkr4zv93xnal8un6d8hvmpsn5jvhfzn3kk38rfcel6awznks7znspg',
  'npub16q4rk48xgvlu0snq36v7lx62akgrjezygmdfsgkjpdde3yykfuhscgxcms',
  'npub19wavu4f7l6l43h24jyskn7fvzy37kcfp67aqjtmv2qgy4lp34nhsda8p6k',
  'npub1zxu639qym0esxnn7rzrt48wycmfhdu3e5yvzwx7ja3t84zyc2r8qz8cx2y',
  'npub1ftt05tgku25m2akgvw6v7aqy5ux5mseqcrzy05g26ml43xf74nyqsredsh',
  'npub1zthq85gksjsjthv8h6rec2qeqs2mu0emrm9xknkhgw7hfl7csrnq6wxm56',
  'npub1q4hnxfzu5nxylg7p6mj40hvw4ec53z0ncdpre0t0huyl8s8zqrfquvz7zr',
  'npub1k9v92lwa7574hx88ld6e0g557e78ed4vehxf465ldfdt2rawq8hq4jvecm',
  'npub1nmr6w7qk0ta36vxysv77jv3d5rqghfc6d8sez8240rf3gja4vsmsd2yha8',
  'npub1g53mukxnjkcmr94fhryzkqutdz2ukq4ks0gvy5af25rgmwsl4ngq43drvk',
  'npub1dmhju6xrn8y09malwrvrrs4krrt6sj7l6gtnf2q7d47nmqtldpgqgctgtm',
]

const RELAYS = [
  'wss://relay.nostr.band',
  'wss://relay.damus.io',
  'wss://wot.dergigi.com',
  'wss://wot.utxo.one',
]

const decoded = NPUBS.map((npub) => ({
  npub,
  pubkey: nip19.decode(npub).data,
}))

const pool = new SimplePool()

console.error(`Querying ${RELAYS.length} relays for ${decoded.length} profiles...`)

const events = await pool.querySync(RELAYS, {
  kinds: [0],
  authors: decoded.map((d) => d.pubkey),
})

console.error(`Got ${events.length} kind:0 events back.`)

// Pick the latest profile event per pubkey (newer events replace older ones).
const latestByPubkey = new Map()
for (const e of events) {
  const prev = latestByPubkey.get(e.pubkey)
  if (!prev || e.created_at > prev.created_at) {
    latestByPubkey.set(e.pubkey, e)
  }
}

let withName = 0
console.log('export const ALLOWED_PARTICIPANTS: AllowedParticipant[] = [')
for (const { npub, pubkey } of decoded) {
  const event = latestByPubkey.get(pubkey)
  let displayName = ''
  if (event) {
    try {
      const profile = JSON.parse(event.content)
      displayName =
        profile.display_name || profile.displayName || profile.name || ''
      if (displayName) withName++
    } catch {
      // ignore malformed JSON
    }
  }
  const safeName = displayName ? JSON.stringify(displayName) : "''"
  console.log(`  { npub: '${npub}', pubkey: '${pubkey}', displayName: ${safeName} },`)
}
console.log(']')

console.error(`\nFound names for ${withName}/${decoded.length} participants.`)

pool.close(RELAYS)
process.exit(0)
