import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inspect, parseAddress, LIMIT } from '../src/engine.ts'
import { examples } from '../src/content.ts'

for (const example of examples)
  for (const input of example.text) {
    test('flag the practice message ' + input.slice(0, 18), () => assert.equal(inspect(input).level, 'stop'))
  }
for (const input of [
  'sift lia lcode daba',
  '3tini code sms',
  'بغيتك تصيفط ليا الكود',
  'أرسل لي رمز التحقق',
  'Envoyez-moi votre code secret',
  'send me the OTP',
  'bghitk tsift lia lcode daba',
]) {
  test('sensitive request ' + input, () => assert.ok(inspect(input).signals.includes('secret')))
}
test('no safety promise about ordinary conversation or HTTPS', () => {
  assert.equal(inspect('On se retrouve devant la gare ?').level, 'unknown')
  assert.equal(inspect('https://shop.example', 'link').level, 'check')
})
test('reject empty, oversized, broken and non-web link input', () => {
  for (const value of [
    '',
    ' ',
    'https://',
    'not an address',
    'http://a.example https://b.example',
    'file:///tmp/test',
    'javascript:alert(1)',
    'a'.repeat(LIMIT + 1),
  ])
    assert.throws(() => inspect(value, 'link'))
  assert.equal(parseAddress('example.org/path').hostname, 'example.org')
})
test('surface the actual host and discard URL credentials, path and query', () => {
  const report = inspect('https://trusted.example:secret@host.example/pay?token=1234', 'link')
  assert.deepEqual(report.hosts, ['host.example'])
  assert.ok(report.signals.includes('mask'))
  assert.equal(report.level, 'stop')
  assert.doesNotMatch(JSON.stringify(report), /1234|trusted|secret|pay/)
})
test('a shortened URL and a numerical host have distinct reasons', () => {
  const report = inspect('voir https://bit.ly/sample et http://192.0.2.9/')
  for (const key of ['short', 'plain', 'ip']) assert.ok(report.signals.includes(key))
  assert.deepEqual(report.hosts, ['bit.ly', '192.0.2.9'])
})
test('domain boundaries and text controls', () => {
  assert.ok(inspect('https://asd.ma.example/').signals.includes('lookalike'))
  assert.ok(!inspect('https://www.asd.ma/').signals.includes('lookalike'))
  assert.ok(inspect('https://exämple.org').signals.includes('encoded'))
  assert.ok(inspect('https://a.example/\u202etest').signals.includes('control'))
})
test('QR actions, executables and remote access are flagged', () => {
  for (const item of ['tel:+111', 'intent://example', 'https://test.example/mobile.apk', 'Installez AnyDesk'])
    assert.equal(inspect(item, 'qr').level, 'stop')
})
test('the nearest prevention guide is independent of the risk level', () => {
  assert.equal(inspect('Votre colis est bloqué, frais de livraison.').guide, 2)
  assert.equal(inspect('مخالفة السير غرامة السرعة').guide, 0)
  assert.equal(inspect('salaire recrutement entretien').guide, 5)
  assert.equal(inspect('Salam, labas ?').guide, undefined)
  assert.equal(inspect('Une visite de cet appartement à louer').level, 'unknown')
})

test('Arabic punctuation, quoted addresses and literal IPv6 hosts in messages', () => {
  assert.deepEqual(inspect('واش هادا هو https://shop.example؟').hosts, ['shop.example'])
  assert.deepEqual(inspect('Le lien «https://shop.example»').hosts, ['shop.example'])
  const ip = inspect('https://[2001:db8::1]', 'link')
  assert.deepEqual(ip.hosts, ['[2001:db8::1]'])
  assert.ok(ip.signals.includes('ip'))
})
test('each warning names the affected hosts once and omits sensitive URL data', () => {
  const r = inspect(
    'Voir https://order.example et http://bit.ly/abc?private=123 ou http://bit.ly/xyz puis https://shop.example/app.apk',
  )
  assert.deepEqual(r.affected.plain, ['bit.ly'])
  assert.deepEqual(r.affected.short, ['bit.ly'])
  assert.deepEqual(r.affected.file, ['shop.example'])
  assert.doesNotMatch(JSON.stringify(r), /private|abc|xyz|apk/)
})
