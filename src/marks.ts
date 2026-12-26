import { amount, normalize, parseAddress, patterns, web, type Mode, type Signal } from './engine.ts'
/** Where each warning sits in the text, for display only. The risk level never depends on this file. */
export type Kind = 'push' | 'money' | 'private' | 'address'
export const kinds: Partial<Record<Signal, Kind>> = {
  rush: 'push',
  prize: 'push',
  pay: 'money',
  trap: 'money',
  secret: 'private',
  card: 'private',
  remote: 'private',
  link: 'address',
  short: 'address',
  mask: 'address',
  plain: 'address',
  ip: 'address',
  encoded: 'address',
  lookalike: 'address',
  file: 'address',
  unreadable: 'address',
  unsafe: 'address',
}
type Role = 'host' | 'decoy'
export type Run = { text: string; kind?: Kind; parts?: { text: string; role?: Role }[] }
const dropped = /[\p{M}\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u
const wordy = /[\p{L}\p{N}\p{M}\u0640]/u
const digit = /\d/
const point = /[.,]/
// Follow engine.normalize one character at a time and remember where each kept character came from.
function fold(input: string, skip: [number, number][]) {
  let text = ''
  const from: number[] = []
  const to: number[] = []
  function keep(char: string, start: number, end: number) {
    if (char === ' ' && (!text || text.endsWith(' '))) return
    text += char
    from.push(start)
    to.push(end)
  }
  let next = 0
  for (let i = 0; i < input.length;) {
    if (skip[next]?.[0] === i) {
      keep(' ', i, skip[next][1])
      i = skip[next++][1]
      continue
    }
    const letter = String.fromCodePoint(input.codePointAt(i)!)
    const end = i + letter.length
    for (const char of letter.toLowerCase().normalize('NFKD')) {
      if (dropped.test(char)) continue
      if (/[٠-٩۰-۹]/.test(char)) keep(String(char.charCodeAt(0) & 15), i, end)
      else if (char === 'ة') keep('ه', i, end)
      else keep(/[’'_-]|\s/.test(char) ? ' ' : char, i, end)
    }
    i = end
  }
  if (text.endsWith(' ')) {
    text = text.slice(0, -1)
    from.pop()
    to.pop()
  }
  return { text, from, to }
}
export function annotate(raw: string, mode: Mode = 'message'): Run[] {
  const input = raw.trim()
  const paint: (Kind | undefined)[] = Array(input.length)
  const role: (Role | undefined)[] = Array(input.length)
  // An address keeps its own colour. Among the others, the last kind applied wins.
  function fill(start: number, end: number, kind: Kind) {
    for (let i = start; i < end; i++) if (paint[i] !== 'address') paint[i] = kind
  }
  const found = [...input.matchAll(web)].map((m) => ({ index: m.index, text: m[0] }))
  const tokens = mode === 'link' || parseAddress(input) ? [{ index: 0, text: input }] : found
  for (const { index, text } of tokens) {
    const clean = text.replace(/[.,;!?،؛؟»”’…)]+$/, '')
    fill(index, index + clean.length, 'address')
    const target = parseAddress(clean) ?? parseAddress(clean.replace(/\]$/, ''))
    if (!target) continue
    // Point at the name the browser would really visit, and at anything placed in front of it.
    const scheme = /^[a-z][a-z\d+.-]*:\/\//i.exec(clean)?.[0].length ?? 0
    const authority = clean.slice(scheme).split(/[/?#]/)[0]
    const at = authority.lastIndexOf('@') + 1
    const rest = authority.slice(at)
    const host = rest.startsWith('[') ? rest.slice(0, rest.indexOf(']') + 1) : rest.replace(/:\d*$/, '')
    let same = false
    try {
      same = Boolean(host) && new URL('https://' + host).hostname === target.hostname
    } catch {}
    if (!same) continue
    const start = index + scheme + at
    role.fill('decoy', index + scheme, start)
    role.fill('host', start, start + host.length)
  }
  for (const m of input.matchAll(
    /(?:^|\s)((?:javascript|data|intent|file|otpauth|bitcoin|tel|sms|upi):\S*)/gi,
  )) {
    const start = m.index + m[0].length - m[1].length
    fill(start, start + m[1].length, 'address')
  }
  const folded = fold(
    input,
    found.map((m) => [m.index, m.index + m.text.length]),
  )
  // If the two readings ever differ, show no phrase marks instead of misplaced ones.
  if (folded.text === normalize(input.replace(web, ' '))) {
    const letter = (i: number) => i >= 0 && i < input.length && wordy.test(input[i])
    const number = (i: number) => i >= 0 && i < input.length && digit.test(input[i])
    function find(kind: Kind, regex: RegExp) {
      for (const m of folded.text.matchAll(new RegExp(regex.source, regex.flags.replace('g', '') + 'g'))) {
        if (!m[0]) continue
        let start = folded.from[m.index]
        let end = folded.to[m.index + m[0].length - 1]
        // Cover the whole word or amount, so a mark never stops inside « 2.99 » or an Arabic word.
        for (;;) {
          if (letter(start - 1)) start--
          else if (point.test(input[start - 1] ?? '') && number(start - 2) && number(start)) start -= 2
          else break
        }
        for (;;) {
          if (letter(end)) end++
          else if (point.test(input[end] ?? '') && number(end + 1) && number(end - 1)) end += 2
          else break
        }
        fill(start, end, kind)
      }
    }
    for (const kind of ['push', 'money', 'private'] as const) {
      for (const [signal, regex] of Object.entries(patterns))
        if (kinds[signal as Signal] === kind) find(kind, regex)
      if (kind === 'money') find(kind, amount)
    }
  }
  const runs: Run[] = []
  for (let i = 0, end = 0; i < input.length; i = end) {
    const kind = paint[i]
    for (end = i; end < input.length && paint[end] === kind;) end++
    // Where one mark cut into another, do not leave a space hanging at either edge.
    if (kind && /^\s|\s$/.test(input.slice(i, end))) {
      for (let j = i; j < end && /\s/.test(input[j]); j++) paint[j] = undefined
      for (let j = end - 1; j >= i && /\s/.test(input[j]); j--) paint[j] = undefined
      end = i
      continue
    }
    const last = runs.at(-1)
    if (!kind && last && !last.kind) {
      last.text += input.slice(i, end)
      continue
    }
    const run: Run = { text: input.slice(i, end), kind }
    if (kind === 'address') {
      run.parts = []
      for (let j = i, stop = i; j < end; j = stop) {
        for (stop = j; stop < end && role[stop] === role[j];) stop++
        run.parts.push({ text: input.slice(j, stop), role: role[j] })
      }
    }
    runs.push(run)
  }
  return runs
}
