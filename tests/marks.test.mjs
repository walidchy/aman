import { test } from 'node:test'
import assert from 'node:assert/strict'
import { annotate, kinds } from '../src/marks.ts'
import { inspect } from '../src/engine.ts'
import { examples } from '../src/content.ts'

const marked = (text, mode) =>
  annotate(text, mode)
    .filter((run) => run.kind)
    .map((run) => [run.kind, run.text])
const hosts = (text, mode) =>
  annotate(text, mode).flatMap((run) => (run.parts ?? []).filter((p) => p.role === 'host').map((p) => p.text))

for (const example of examples)
  for (const input of example.text) {
    test('marks agree with the report for ' + input.slice(0, 18), () => {
      const runs = annotate(input)
      assert.equal(runs.map((run) => run.text).join(''), input)
      const reported = new Set(inspect(input).signals.map((signal) => kinds[signal]))
      const shown = new Set(runs.map((run) => run.kind).filter(Boolean))
      reported.delete(undefined)
      assert.deepEqual([...shown].sort(), [...reported].sort())
    })
  }
test('each word, amount and address is marked whole', () => {
  assert.deepEqual(marked(examples[0].text[3]), [
    ['money', 'Pay'],
    ['money', '$2.99'],
    ['money', 'fee'],
    ['push', 'now'],
    ['address', 'https://parcel.example/track'],
  ])
  assert.deepEqual(marked('Total 1,250.50 EUR aujourd’hui'), [['money', '1,250.50 EUR']])
})
test('accents, Arabic marks and Arabic digits map back to the original letters', () => {
  assert.deepEqual(
    marked('Votre colis est bloqué. Réglez les frais maintenant').map((m) => m[1]),
    ['bloqué', 'Réglez', 'frais', 'maintenant'],
  )
  assert.deepEqual(
    marked('طردك معلّق. ادفع رسوم التوصيل فورًا').map((m) => m[1]),
    ['ادفع', 'رسوم', 'فورًا'],
  )
  assert.deepEqual(marked('Urgent ١٥ MAD'), [
    ['push', 'Urgent'],
    ['money', '١٥ MAD'],
  ])
})
test('a request for a code outranks the hurry around it', () => {
  assert.deepEqual(marked('Send the verification code now'), [
    ['private', 'verification code'],
    ['push', 'now'],
  ])
  assert.deepEqual(marked('sift liya lcode daba'), [
    ['private', 'sift liya lcode'],
    ['push', 'daba'],
  ])
})
test('the real host is singled out and anything before @ is a decoy', () => {
  const [run] = annotate('https://trusted.example:secret@host.example/pay?token=1234', 'link')
  assert.deepEqual(run.parts, [
    { text: 'https://', role: undefined },
    { text: 'trusted.example:secret@', role: 'decoy' },
    { text: 'host.example', role: 'host' },
    { text: '/pay?token=1234', role: undefined },
  ])
  assert.deepEqual(hosts('https://[2001:db8::1]:8080/a', 'link'), ['[2001:db8::1]'])
  assert.deepEqual(hosts('Voir exämple.org/a et HTTP://Shop.Example:8080.'), ['exämple.org', 'Shop.Example'])
  assert.deepEqual(hosts('example.org/path'), ['example.org'])
})
test('closing punctuation stays outside an address', () => {
  assert.deepEqual(marked('واش هادا هو https://shop.example؟'), [['address', 'https://shop.example']])
  assert.deepEqual(marked('Le lien «https://shop.example» (ou shop.example).').at(-1), [
    'address',
    'shop.example',
  ])
})
test('app links and unreadable addresses are marked without naming a host', () => {
  assert.deepEqual(marked('tel:+111', 'qr'), [['address', 'tel:+111']])
  assert.deepEqual(marked('Ouvrez intent://example ici'), [['address', 'intent://example']])
  assert.deepEqual(hosts('voir -shop.example'), [])
})
test('ordinary text has no marks and surrounding space is dropped', () => {
  assert.deepEqual(annotate('  See you at the library\n'), [
    { text: 'See you at the library', kind: undefined },
  ])
  assert.deepEqual(annotate(''), [])
})
test('a reading that cannot be mapped back shows no phrase marks', () => {
  // A capital sigma at the end of a word lowers differently alone and in context.
  assert.equal(inspect('ΟΔΟΣ pay now').level, 'stop')
  assert.deepEqual(marked('ΟΔΟΣ pay now'), [])
  assert.deepEqual(marked('ΟΔΟΣ pay now https://a.example'), [['address', 'https://a.example']])
})
