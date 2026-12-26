import { relatedGuide } from './match.ts'
/** Pure, bounded checks. Never resolve, fetch, or render a submitted address. */
export const LIMIT = 4000
export type Mode = 'message' | 'link' | 'image' | 'qr'
export type Level = 'stop' | 'check' | 'unknown'
const patterns = {
  secret:
    /\b(?:otp|cvv|cvc|pin|password|mot de passe|code (?:secret|sms|recu|de (?:validation|verification|confirmation))|(?:t?sift|t?seft|3ti|donne|envoy|send)\w* (?:li |lia |moi |le |the |had |ton |votre |l){0,3}code)\b|رمز (?:التحقق|التاكيد|التفعيل|المرور)|الرقم السري|كلم[هة] (?:السر|المرور)|(?:صيفط|عطي|ارسل|ابعث|سيفط).{0,18}(?:كود|رمز)|كود (?:التاكيد|التحقق|لي وصلك)/,
  card: /\b(?:carte (?:bancaire|bleue)|card (?:number|details)|numero de carte|donnees bancaires|cin|coordonnees bancaires|rib)\b|بطاق[هة] (?:التعريف|البنك|الائتمان)|معلوماتك البنكيه|رقم البطاقه/,
  rush: /\b(?:urgent\w*|immediat\w*|derni(?:er|ere) (?:chance|rappel|avis)|maintenant|expire\w*|suspend\w*|bloque\w*|vite|now|today|asap|daba|db|deghya|zerb|24h)\b|دابا|بسرعه|فورا|حالا|عاجل|سيتم (?:توقيف|تعليق|حظر)|غادي يتبلوكا/,
  pay: /\b(?:pay(?:ez|er|ment)?|regle[rz]|paiement|frais|acompte|avance|depot|virement|verse[rz]|transfe(?:re[rz]|r)|caution|deposit|kh(?:a)?ll?e?s\w*|(?:seft|sift)\w* .{0,18}(?:dh|mad|dhs|flous)|\d+\s?(?:dh|mad|dhs|dirhams?))\b|تسبيق|تحويل|دفع|خلص|عربون|رسوم|درهم|الفلوس/,
  prize:
    /\b(?:felicitations|gagne[rz]?|gagnant\w*|cadeau|tirage au sort|loterie|rbe7ti|rb7ti|prize|winner|reward)\b|مبروك|ربحتي|جائزه|فزت/,
  remote:
    /\b(?:anydesk|teamviewer|acces a distance|remote access|partage\w* (?:ton|votre) ecran)\b|شارك.{0,8}الشاشه|التحكم عن بعد/,
  trap: /\b(?:sans (?:visite|entretien)|avant (?:la )?visite|avant livraison|qbel (?:ma |l)?(?:visite|tchof)|hors (?:de la )?plateforme|frais (?:de )?(?:dossier|recrutement|formation))\b|قبل (?:الزياره|ما تشوف|المعاينه)|بلا مقابله|مصاريف التسجيل/,
}
export type Signal =
  | keyof typeof patterns
  | 'short'
  | 'mask'
  | 'plain'
  | 'ip'
  | 'encoded'
  | 'link'
  | 'control'
  | 'unsafe'
  | 'lookalike'
  | 'file'
  | 'unreadable'
const shorteners = [
  'bit.ly',
  't.co',
  'tinyurl.com',
  'cutt.ly',
  'is.gd',
  'rb.gy',
  'tiny.cc',
  'ow.ly',
  'shorturl.at',
  'rebrand.ly',
]
const references = ['amendes.justice.gov.ma', 'asd.ma', 'dgssi.gov.ma']
const inside = (host: string, domain: string) => host === domain || host.endsWith('.' + domain)
function normalize(raw: string) {
  return raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\p{M}\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu, '')
    .replace(/ة/g, 'ه')
    .replace(/[’'_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
const web =
  /(?:https?:\/\/|www\.)[^\s<>"']+|(?:[\p{L}\p{N}_-]+\.)+(?:\p{L}{2,63}|xn--[\w-]+)(?::\d+)?(?:[/?#][^\s<>"']*)?/giu
export function parseAddress(value: string) {
  if (!value || /[\s<>]/.test(value) || /^(?!https?:)[a-z][a-z\d+.-]*:(?!\d)/i.test(value)) return
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : 'https://' + value)
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      !/[.:]/.test(url.hostname) ||
      url.hostname.includes('..')
    )
      return
    return url
  } catch {
    return
  }
}

export function inspect(raw: string, mode: Mode = 'message') {
  if (raw.length > LIMIT) throw new Error('size')
  const input = raw.trim()
  if (!input) throw new Error('empty')
  if (mode === 'link' && !parseAddress(input)) throw new Error('url')
  const flags = new Set<Signal>()
  const hosts = new Set<string>()
  // Keep only affected hostnames, never credentials, full addresses, or query strings.
  const affected: Partial<Record<Signal, string[]>> = {}
  const add = (s: Signal) => flags.add(s)
  const has = (s: Signal) => flags.has(s)
  if (/[\u200b\u202a-\u202e\u2066-\u2069\ufeff]/.test(input)) add('control')
  if (/(?:^|\s)(?:javascript|data|intent|file|otpauth|bitcoin|tel|sms|upi):/i.test(input)) add('unsafe')
  const urls = mode === 'link' || parseAddress(input) ? [input] : (input.match(web) ?? [])
  for (const token of urls) {
    // Remove trailing prose punctuation, preserving a bracketed IPv6 literal.
    const clean = token.replace(/[.,;!?،؛؟»”’…)]+$/, '')
    const target = parseAddress(clean) ?? parseAddress(clean.replace(/\]$/, ''))
    if (!target) {
      add('unreadable')
      continue
    }
    const host = target.hostname.replace(/\.$/, '')
    hosts.add(host)
    function flag(key: Signal) {
      add(key)
      const list = (affected[key] ??= [])
      if (!list.includes(host)) list.push(host)
    }
    if (target.username || target.password) flag('mask')
    if (target.protocol === 'http:') flag('plain')
    if (shorteners.some((s) => inside(host, s))) flag('short')
    if (/^\d+(?:\.\d+){3}$|^\[/.test(host)) flag('ip')
    if (host.includes('xn--')) flag('encoded')
    if (references.some((r) => host.includes(r) && !inside(host, r))) flag('lookalike')
    if (/\.(apk|exe|scr|bat|cmd|msi|dmg|js)$/i.test(target.pathname)) flag('file')
  }
  const message = normalize(input.replace(web, ' '))
  for (const [key, regex] of Object.entries(patterns)) {
    if (regex.test(message)) add(key as keyof typeof patterns)
  }
  if (hosts.size) add('link')
  const severe: Signal[] = ['secret', 'remote', 'mask', 'lookalike', 'file', 'unsafe']
  const stop =
    severe.some(has) ||
    (has('link') && (has('card') || has('pay') || has('prize') || has('rush'))) ||
    (has('pay') && (has('trap') || has('rush') || has('prize'))) ||
    (has('rush') && has('card'))
  const level: Level = stop ? 'stop' : flags.size ? 'check' : 'unknown'
  return { level, signals: [...flags], hosts: [...hosts], affected, guide: relatedGuide(message) }
}
export type Report = ReturnType<typeof inspect>
