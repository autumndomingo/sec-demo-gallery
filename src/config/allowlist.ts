export interface AllowedParticipant {
  npub: string
  pubkey: string
  displayName: string
}

// To refresh display names from Nostr, run: node scripts/fetch-profile-names.mjs
export const ALLOWED_PARTICIPANTS: AllowedParticipant[] = [
  { npub: 'npub1m3kzj0awvqy79fygptdfetyq07mrlmtnzlk4lul9nvpqn6xnpkhq3ryww3', pubkey: 'dc6c293fae6009e2a4880ada9cac807fb63fed7317ed5ff3e59b0209e8d30dae', displayName: 'Maroon' },
  { npub: 'npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm', pubkey: 'd60bdad03468f5f8c85b1b10db977e310a5aafab33750dfadb37488b02bfc8d7', displayName: 'yo' },
  { npub: 'npub1dergggklka99wwrs92yz8wdjs952h2ux2ha2ed598ngwu9w7a6fsh9xzpc', pubkey: '6e468422dfb74a5738702a8823b9b28168abab8655faacb6853cd0ee15deee93', displayName: 'Gigi' },
  { npub: 'npub1c03rad0rwmk4sjtn5mswlk4cu0v3rhndakzczy9pyjpv50dk2wdqnysgwx', pubkey: 'c3e23eb5e376ed584973a6e0efdab8e3d911de6ded858110a12482ca3db6539a', displayName: 'c03rad0r' },
  { npub: 'npub1hw6amg8p24ne08c9gdq8hhpqx0t0pwanpae9z25crn7m9uy7yarse465gr', pubkey: 'bbb5dda0e15567979f0543407bdc2033d6f0bbb30f72512a981cfdb2f09e2747', displayName: 'Arjen' },
  { npub: 'npub175aemydge5thld9peuyp5xmdtp6e5wq77ys203dp3s88pjhgpxpsvgkemm', pubkey: 'f53b9d91a8cd177fb4a1cf081a1b6d58759a381ef120a7c5a18c0e70cae80983', displayName: 'Thomas' },
  { npub: 'npub15ymzglvv4alrp06q85eqqmawegxf688v0gtqwhjpgtp0a4k2mesqshkwwx', pubkey: 'a136247d8caf7e30bf403d32006faeca0c9d1cec7a16075e4142c2fed6cade60', displayName: 'Shadrach' },
  { npub: 'npub1gzuushllat7pet0ccv9yuhygvc8ldeyhrgxuwg744dn5khnpk3gs3ea5ds', pubkey: '40b9c85fffeafc1cadf8c30a4e5c88660ff6e4971a0dc723d5ab674b5e61b451', displayName: 'Gzuuus' },
  { npub: 'npub1zc6ts76lel22d38l9uk7zazsen8yd7dtuzcz5uv8d3vkast9hlks4725sl', pubkey: '1634b87b5fcfd4a6c4ff2f2de17450ccce46f9abe0b02a71876c596ec165bfed', displayName: 'k0' },
  { npub: 'npub1r7psmkr4zv93xnal8un6d8hvmpsn5jvhfzn3kk38rfcel6awznks7znspg', pubkey: '1f830dd875130b134fbf3f27a69eecd8613a499748a71b5a271a719febae14ed', displayName: 'Dimi' },
  { npub: 'npub16q4rk48xgvlu0snq36v7lx62akgrjezygmdfsgkjpdde3yykfuhscgxcms', pubkey: 'd02a3b54e6433fc7c2608e99ef9b4aed9039644446da9822d20b5b9890964f2f', displayName: 'oleksky' },
  { npub: 'npub19wavu4f7l6l43h24jyskn7fvzy37kcfp67aqjtmv2qgy4lp34nhsda8p6k', pubkey: '2bbace553efebf58dd55912169f92c1123eb6121d7ba092f6c50104afc31acef', displayName: 'Johnathan Corgan' },
  { npub: 'npub1zxu639qym0esxnn7rzrt48wycmfhdu3e5yvzwx7ja3t84zyc2r8qz8cx2y', pubkey: '11b9a89404dbf3034e7e1886ba9dc4c6d376f239a118271bd2ec567a889850ce', displayName: 'Justin Moon' },
  { npub: 'npub1ftt05tgku25m2akgvw6v7aqy5ux5mseqcrzy05g26ml43xf74nyqsredsh', pubkey: '4ad6fa2d16e2a9b576c863b4cf7404a70d4dc320c0c447d10ad6ff58993eacc8', displayName: 'redshift' },
  { npub: 'npub1zthq85gksjsjthv8h6rec2qeqs2mu0emrm9xknkhgw7hfl7csrnq6wxm56', pubkey: '12ee03d11684a125dd87be879c28190415be3f3b1eca6b4ed743bd74ffd880e6', displayName: 'SatsAndSports' },
  { npub: 'npub1q4hnxfzu5nxylg7p6mj40hvw4ec53z0ncdpre0t0huyl8s8zqrfquvz7zr', pubkey: '056f33245ca4cc4fa3c1d6e557dd8eae714889f3c3423cbd6fbf09f3c0e200d2', displayName: 'Alex Xie' },
  { npub: 'npub1k9v92lwa7574hx88ld6e0g557e78ed4vehxf465ldfdt2rawq8hq4jvecm', pubkey: 'b158557dddf53d5b98e7fb7597a294f67c7cb6accdcc9aea9f6a5ab50fae01ee', displayName: 'Chester Arinc' },
  { npub: 'npub1nmr6w7qk0ta36vxysv77jv3d5rqghfc6d8sez8240rf3gja4vsmsd2yha8', pubkey: '9ec7a778167afb1d30c4833de9322da0c08ba71a69e1911d5578d3144bb56437', displayName: 'balas' },
  { npub: 'npub1g53mukxnjkcmr94fhryzkqutdz2ukq4ks0gvy5af25rgmwsl4ngq43drvk', pubkey: '4523be58d395b1b196a9b8c82b038b6895cb02b683d0c253a955068dba1facd0', displayName: 'Sirius' },
  { npub: 'npub1dmhju6xrn8y09malwrvrrs4krrt6sj7l6gtnf2q7d47nmqtldpgqgctgtm', pubkey: '6eef2e68c399c8f2efbf70d831c2b618d7a84bdfd21734a81e6d7d3d817f6850', displayName: 'lauri' },
]

export const ALLOWED_PUBKEYS = ALLOWED_PARTICIPANTS.map((p) => p.pubkey)
