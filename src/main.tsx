import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  createContext,
  useContext,
  useRef,
  useId,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  Sun,
  Moon,
  ChevronDown,
  type LucideIcon,
  LockKeyhole,
  ClipboardPaste,
  ScanSearch,
  WalletCards,
  BookOpenText,
  MessageCircleQuestionMark,
  Copy,
  Check,
  UploadCloud,
  LoaderCircle,
  TriangleAlert,
  ArrowLeft,
  X,
  Plus,
  RotateCcw,
  CircleCheck,
  ExternalLink,
} from 'lucide-react'
import {
  codes,
  languages,
  signals,
  levels,
  caution,
  nextStep,
  examples,
  guides,
  checks,
  lastCheck,
  rescue,
  source,
  type Locale,
  type Words,
} from './content.ts'
import { inspect, LIMIT, type Level, type Mode, type Report, type Signal } from './engine.ts'
import { annotate, kinds, type Kind } from './marks.ts'
import { readImage } from './readImage.ts'
import { glaze, mountWall, type Tone } from './wall.ts'
import './style.css'

const Language = createContext<Locale>(0)
// French sets a space before ? ! : ; and inside « ». Keep each mark on the line of its word.
const tie = (s: string) => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
const useWords = () => {
  const l = useContext(Language)
  return (...words: Words) => (l ? words[l] : tie(words[0]))
}
const pages = ['scan', 'trade', 'radar', 'family', 'sos', 'privacy'] as const
type Page = (typeof pages)[number]
const nav: Words[] = [
  ['Analyser', 'فحص', 'فحص', 'Scanner'],
  ['Transactions', 'المعاملات', 'المعاملات', 'Payments'],
  ['Radar', 'رادار', 'الرادار', 'Scam guide'],
  ['Famille', 'العائلة', 'العائلة', 'Quiz'],
  ['SOS', 'نجدة', 'نجدة', 'Get help'],
  ['Confidentialité', 'الخصوصية', 'الخصوصية', 'Privacy'],
]
// Drawn on the tab bar of a phone only. Words are enough in the wide header.
const tabs: LucideIcon[] = [ScanSearch, WalletCards, BookOpenText, MessageCircleQuestionMark]
const modes: Mode[] = ['message', 'link', 'image', 'qr']
const labels: Words[] = [
  ['Message', 'ميساج', 'رسالة', 'Message'],
  ['Lien', 'لينك', 'رابط', 'Link'],
  ['Capture', 'تصويرة', 'صورة', 'Screenshot'],
  ['QR code', 'كود QR', 'رمز QR', 'QR code'],
]
const tagline: Words = ['Un doute ? Vérifiez.', 'شكّيتي؟ تأكّد.', 'لديك شكّ؟ تحقّق.', 'Check before you click.']

// The browser's own bar takes the colour of the wall.
function paint() {
  const ground = getComputedStyle(document.documentElement).getPropertyValue('--wall').trim()
  if (ground) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground)
}
// Give the wall the colour of a verdict, spreading from the button that asked for it.
function tint(tone: Tone, from?: DOMRect) {
  document.documentElement.dataset.tone = tone
  glaze(tone, from)
  paint()
}
// Change what is on screen inside a view transition where the browser has them and motion is welcome.
function change(update: () => void, then?: () => void) {
  const apply = () => {
    flushSync(update)
    then?.()
  }
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return apply()
  document.startViewTransition(apply)
}
function Wall() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => mountWall(canvas.current!), [])
  return <canvas className="wall" aria-hidden="true" ref={canvas} />
}
const star =
  'M12.00 0.60 15.34 3.94 20.06 3.94 20.06 8.66 23.40 12.00 20.06 15.34 20.06 20.06 15.34 20.06 12.00 23.40 8.66 20.06 3.94 20.06 3.94 15.34 0.60 12.00 3.94 8.66 3.94 3.94 8.66 3.94z'
function Logo() {
  return (
    <a className="logo" href="#scan" dir="ltr">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d={
            star +
            'M12.00 7.21 13.40 8.61 15.39 8.61 15.39 10.60 16.79 12.00 15.39 13.40 15.39 15.39 13.40 15.39 12.00 16.79 10.60 15.39 8.61 15.39 8.61 13.40 7.21 12.00 8.61 10.60 8.61 8.61 10.60 8.61z'
          }
        />
      </svg>
      AMAN
    </a>
  )
}
function ThemeButton() {
  const t = useWords()
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'night'
    paint()
  }, [light])
  const label = light
    ? t('Mode nuit', 'الوضع الليلي', 'الوضع الليلي', 'Dark mode')
    : t('Mode jour', 'الوضع النهاري', 'الوضع النهاري', 'Light mode')
  return (
    <button
      className="theme"
      aria-label={label}
      title={label}
      onClick={() => {
        change(() => setLight(!light))
        try {
          localStorage.setItem('aman.theme', light ? 'night' : 'light')
        } catch {}
      }}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  )
}

function Header({ page, setLang }: { page: Page; setLang: (l: Locale) => void }) {
  const l = useContext(Language),
    t = useWords()
  return (
    <header>
      <div className="bar wrap">
        <Logo />
        <nav aria-label={t('Navigation', 'القائمة', 'القائمة', 'Navigation')}>
          {tabs.map((Icon, i) => (
            <a key={pages[i]} href={'#' + pages[i]} aria-current={page === pages[i] ? 'page' : undefined}>
              <Icon />
              {nav[i][l]}
            </a>
          ))}
        </nav>
        <div className="tools">
          <ThemeButton />
          <label className="language">
            <b>{['FR', 'دارجة', 'عربي', 'EN'][l]}</b>
            <ChevronDown />
            <select
              aria-label={t('Langue', 'اللغة', 'اللغة', 'Language')}
              value={l}
              onChange={(e) => setLang(Number(e.target.value) as Locale)}
            >
              {[3, 0, 2, 1].map((i) => (
                <option key={i} value={i}>
                  {languages[i]}
                </option>
              ))}
            </select>
          </label>
          <a className="sos" href="#sos">
            {nav[4][l]}
          </a>
        </div>
      </div>
    </header>
  )
}
function Privacy() {
  const t = useWords()
  return (
    <a className="privacy" href="#privacy">
      <LockKeyhole />
      {t(
        'Analyse privée sur votre appareil',
        'الفحص كيبقى فجهازك',
        'فحص خاص على جهازك',
        'Private analysis on your device',
      )}
    </a>
  )
}
function Share({ text }: { text: string }) {
  const t = useWords()
  const [copied, setCopied] = useState({ text: '', state: '' })
  const state = copied.text === text ? copied.state : ''
  return (
    <div className="copy">
      <button
        className="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            setCopied({ text, state: 'done' })
          } catch {
            setCopied({ text, state: 'manual' })
          }
        }}
      >
        {state === 'done' ? <Check /> : <Copy />}
        {state === 'done'
          ? t('Conseil copié', 'تنسخات النصيحة', 'نُسخت النصيحة', 'Advice copied')
          : t('Copier le conseil', 'نسخ النصيحة', 'نسخ النصيحة', 'Copy advice')}
      </button>
      {state === 'manual' && (
        <textarea
          readOnly
          aria-label={t('Copie manuelle', 'نسخ يدوي', 'نسخ يدوي', 'Copy manually')}
          value={text}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  )
}
// One of several choices. The raised tile slides to the choice that was made.
function Segments({
  name,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  name: string
  label: string
  items: string[]
  value: number
  onChange: (index: number) => void
  disabled?: boolean
}) {
  const locale = useContext(Language)
  const box = useRef<HTMLDivElement>(null)
  const pick = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const group = box.current!
    const mark = pick.current!
    function place() {
      const chosen = group.querySelectorAll('button')[value]
      if (!chosen) return
      // Measured from the edge where the line starts, so the same numbers hold if the direction changes.
      const outer = group.getBoundingClientRect()
      const inner = chosen.getBoundingClientRect()
      const rtl = getComputedStyle(group).direction === 'rtl'
      mark.style.setProperty('--x', (rtl ? outer.right - inner.right : inner.left - outer.left) + 'px')
      mark.style.setProperty('--y', inner.top - outer.top + 'px')
      mark.style.width = inner.width + 'px'
      mark.style.height = inner.height + 'px'
    }
    place()
    void document.fonts.ready.then(place)
    // The first position is set without movement. Later ones slide.
    const ready = requestAnimationFrame(() => mark.setAttribute('data-ready', ''))
    const watch = new ResizeObserver(place)
    watch.observe(group)
    for (const button of group.querySelectorAll('button')) watch.observe(button)
    return () => {
      cancelAnimationFrame(ready)
      watch.disconnect()
    }
  }, [value, locale, items.length])
  return (
    <div className={'seg ' + name} role="group" aria-label={label} ref={box}>
      <span className="pick" ref={pick} />
      {items.map((text, i) => (
        <button key={i} disabled={disabled} aria-pressed={value === i} onClick={() => onChange(i)}>
          {text}
        </button>
      ))}
    </div>
  )
}
// A sentence of advice, set apart from the text around it.
function Tip({
  icon: Icon,
  tone = '',
  live,
  children,
}: {
  icon?: LucideIcon
  tone?: string
  live?: boolean
  children: ReactNode
}) {
  return (
    <div className={'tip ' + tone} aria-live={live ? 'polite' : undefined}>
      {Icon && <Icon />}
      <div>{children}</div>
    </div>
  )
}
// What decides the verdict is read first. Reasons of one kind stay together.
const weight: Signal[] = [
  'secret',
  'remote',
  'card',
  'mask',
  'lookalike',
  'file',
  'unsafe',
  'pay',
  'trap',
  'prize',
  'rush',
  'encoded',
  'ip',
  'short',
  'plain',
  'unreadable',
  'link',
  'control',
]
// A long address may wrap after a dot or a slash, never in the middle of a word when that can be avoided.
const breakable = (text: string) =>
  (text.match(/[^/?&=.]*[/?&=.]+|[^/?&=.]+$/g) ?? [text]).flatMap((piece, i) =>
    i ? [<wbr key={i} />, piece] : [piece],
  )
// The message as it was sent, with every phrase and address the report mentions marked in place.
function Marked({ text, mode }: { text: string; mode: Mode }) {
  const runs = useMemo(() => annotate(text, mode), [text, mode])
  return (
    <p className={'msg' + (text.length > 220 ? ' long' : '')} dir="auto">
      {runs.map((run, i) =>
        run.kind ? (
          <mark key={i} data-kind={run.kind} dir={run.parts ? 'ltr' : undefined}>
            {run.parts
              ? run.parts.map((part, j) => (
                  <span key={j} className={part.role}>
                    {breakable(part.text)}
                  </span>
                ))
              : run.text}
          </mark>
        ) : (
          run.text
        ),
      )}
    </p>
  )
}
const strength: Record<Level, number> = { unknown: 1, check: 2, stop: 3 }
// Three stars: the more that are filled, the more reason to stop.
function Meter({ level }: { level: Level }) {
  return (
    <span className="meter" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" data-on={n <= strength[level] ? '' : undefined}>
          <path d={star} />
        </svg>
      ))}
    </span>
  )
}
function Result({
  report,
  text,
  mode,
  reset,
  edit,
}: {
  report: Report
  text: string
  mode: Mode
  reset: () => void
  edit: () => void
}) {
  const t = useWords()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  const related = report.guide === undefined ? undefined : guides[report.guide]
  const high = report.level === 'stop'
  const reasons = [...report.signals].sort((a, b) => weight.indexOf(a) - weight.indexOf(b))
  const advice = high
    ? t(...nextStep)
    : t(
        'Vérifiez la demande avec la personne ou l’organisme par un autre canal connu.',
        'تأكد من الطلب مع مولاه بطريقة أخرى كتعرفها.',
        'تحقق من الطلب مع صاحبه عبر وسيلة أخرى معروفة.',
        'Contact the sender through a different channel you already trust.',
      )
  return (
    <article className={'result ' + report.level} aria-live="polite">
      <div className="sectionHead wrap">
        <button className="text" onClick={edit}>
          <ArrowLeft />
          {t('Modifier', 'بدّل', 'تعديل', 'Edit')}
        </button>
        <button className="text" onClick={reset}>
          <RotateCcw />
          {t('Nouvelle analyse', 'فحص جديد', 'فحص جديد', 'New scan')}
        </button>
      </div>
      <div className="summary wrap">
        <div className="verdict">
          <Meter level={report.level} />
          <h2 tabIndex={-1} ref={heading}>
            {t(...levels[report.level])}
          </h2>
          <p>{advice}</p>
        </div>
        <div className="actions">
          <Share text={'AMAN · ' + (related ? t(...related.tip) : advice)} />
          <a href="#sos" className="secondary">
            {t('J’ai cliqué ou payé', 'راه كليكيت ولا خلصت', 'ضغطت أو دفعت', 'I already clicked or paid')}
          </a>
        </div>
        <p className="fine">{t(...caution)}</p>
      </div>
      <section className="findings sheet">
        <div className="split wrap">
          <div className="evidence">
            <h3>{t(...labels[modes.indexOf(mode)])}</h3>
            <Marked text={text} mode={mode} />
            {report.hosts.length > 0 && (
              <div className="hosts">
                <h3>{t('Vraie adresse', 'العنوان الحقيقي', 'العنوان الحقيقي', 'Real address')}</h3>
                {report.hosts.map((host) => (
                  <code key={host} dir="ltr">
                    {host}
                  </code>
                ))}
              </div>
            )}
          </div>
          <div className="notes">
            {reasons.length > 0 && (
              <>
                <h3>
                  {t(
                    'Ce qui mérite votre attention',
                    'رد بالك من هادشي',
                    'ما يستدعي انتباهك',
                    'What we found',
                  )}
                </h3>
                <ul className="reasons">
                  {reasons.map((key) => (
                    <li key={key} data-kind={kinds[key]}>
                      {t(...signals[key])}
                      {report.hosts.length > 1 &&
                        report.affected[key]?.map((host) => (
                          <code className="affected" dir="ltr" key={host}>
                            {host}
                          </code>
                        ))}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {related && (
              <>
                <h3>{t('Que faire', 'شنو تدير', 'ماذا تفعل', 'What to do')}</h3>
                <Tip>
                  <p>{t(...related.tip)}</p>
                </Tip>
              </>
            )}
            {!reasons.length && (
              <>
                <h3>{t('À savoir', 'خاصك تعرف', 'للعلم', 'Keep in mind')}</h3>
                <Tip tone="plain">
                  <p>
                    {t(
                      'AMAN repère certains indices dans le texte. L’identité de l’expéditeur reste à vérifier.',
                      'أمان كيقلب على علامات فالنص. خاصك تتأكد من هوية اللي صيفط الميساج.',
                      'يبحث أمان عن مؤشرات في النص. تحقّق من هوية المرسل.',
                      'These checks only cover known warning signs. Verify the sender independently.',
                    )}
                  </p>
                </Tip>
              </>
            )}
          </div>
        </div>
      </section>
    </article>
  )
}

const errors: Record<string, Words> = {
  empty: [
    'Ajoutez un message ou choisissez un exemple.',
    'كتب ميساج ولا جرب مثال.',
    'أضف رسالة أو اختر مثالًا.',
    'Paste a message or choose an example to try.',
  ],
  url: [
    'Entrez une seule adresse web valide.',
    'دخل لينك واحد صحيح.',
    'أدخل عنوان موقع واحدًا صالحًا.',
    'Enter one valid web address.',
  ],
  type: [
    'Utilisez une image JPG, PNG ou WebP de 6 Mo maximum.',
    'اختار تصويرة JPG، PNG ولا WebP حتى لـ 6 ميغا.',
    'اختر صورة JPG أو PNG أو WebP حتى 6 ميغابايت.',
    'Choose a JPG, PNG or WebP file up to 6 MB.',
  ],
  size: [
    'Le texte dépasse 4 000 caractères. Vérifiez-le par parties.',
    'النص فات 4000 حرف. قسمو على أجزاء.',
    'يتجاوز النص 4000 حرف. افحصه على أجزاء.',
    'The limit is 4,000 characters. Check the text in smaller parts.',
  ],
  paste: [
    'Collez le texte directement dans le champ.',
    'لسق النص فالخانة مباشرة.',
    'ألصق النص مباشرة في الحقل.',
    'Paste directly into the text field.',
  ],
  qr: [
    'Aucun QR code lisible. Essayez une image plus nette.',
    'ما تقراش الكود. جرب تصويرة أوضح.',
    'تعذرت قراءة الرمز. جرّب صورة أوضح.',
    'No readable QR code found. Try a clearer image.',
  ],
  ocr: [
    'Lecture impossible. Essayez une autre capture ou saisissez le texte.',
    'ما قدرناش نقراوها. جرب تصويرة أخرى ولا كتب النص.',
    'تعذرت القراءة. جرّب صورة أخرى أو اكتب النص.',
    'Could not read the image. Try another screenshot or type the text.',
  ],
}
const linkLabels: Words[] = [
  ['Livraison', 'التوصيل', 'التوصيل', 'Delivery'],
  ['Fausse amende', 'غرامة مزيفة', 'غرامة مزيفة', 'Traffic fine'],
  ['Site masqué', 'موقع مخبي', 'موقع مخفي', 'Hidden domain'],
]
// The key to the marks, in the order a report lists them.
const key: { kind: Kind; title: Words; text: Words }[] = [
  {
    kind: 'private',
    title: ['Codes et mots de passe', 'الكود وكلمة السر', 'الرموز وكلمات المرور', 'Codes and passwords'],
    text: [
      'Gardez-les pour vous, peu importe qui les demande.',
      'ما تعطيهم لحتى واحد، شكون ما كان.',
      'لا تشاركها مع أحد مهما كان الطالب.',
      'Keep these to yourself, whoever asks.',
    ],
  },
  {
    kind: 'push',
    title: ['Pression et argent', 'الزربة والفلوس', 'الاستعجال والمال', 'Pressure and money'],
    text: [
      'Des mots qui vous pressent ou vous poussent à payer.',
      'كلمات كتزربك ولا كتدفعك تخلص.',
      'كلمات تستعجلك أو تدفعك إلى الدفع.',
      'Words that rush you or push you to pay.',
    ],
  },
  {
    kind: 'address',
    title: ['La vraie adresse', 'العنوان الحقيقي', 'العنوان الحقيقي', 'The real address'],
    text: [
      'Le site où mène le lien est en gras. AMAN ne l’ouvre jamais.',
      'الموقع اللي غادي يديك ليه اللينك مكتوب بالغليظ. أمان ما كيفتحوش.',
      'الموقع الذي يقود إليه الرابط مكتوب بخط عريض. لا يفتحه أمان أبدًا.',
      'The site a link leads to is in bold. AMAN never opens it.',
    ],
  },
]
function Key() {
  const t = useWords()
  const locale = useContext(Language)
  return (
    <section className="key wrap">
      <h2>{t('Ce que montre une analyse', 'شنو كيبيّن الفحص', 'ما يُظهره الفحص', 'What a check shows')}</h2>
      <div className="split">
        <div className="evidence">
          <Marked text={examples[1].text[locale] + ' https://bank.example@verify.example'} mode="message" />
        </div>
        <ul className="reasons">
          {key.map((mark) => (
            <li key={mark.kind} data-kind={mark.kind}>
              <b>{t(...mark.title)}</b>
              {t(...mark.text)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
function Scanner() {
  const t = useWords()
  const locale = useContext(Language)
  const [mode, setMode] = useState<Mode>('message')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [report, setReport] = useState<Report>()
  const issue = text.length > LIMIT ? 'size' : error
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const send = useRef<HTMLButtonElement>(null)
  const mounted = useRef(true)
  const image = mode === 'image' || mode === 'qr'
  const link = mode === 'link'
  // An image tab starts with a place to drop the file. Once it is read, the text can be corrected.
  const choosing = image && !text
  useEffect(
    () => () => {
      mounted.current = false
      tint('calm')
    },
    [],
  )
  const reset = (n: Mode = 'message', v = '') => {
    setMode(n)
    setError('')
    setText(v)
    setReport(undefined)
  }
  function run() {
    if (choosing) {
      picker.current?.click()
      return
    }
    let found: Report
    try {
      found = inspect(text, mode)
    } catch (e) {
      setError((e as Error).message)
      input.current?.focus()
      return
    }
    tint(found.level, send.current?.getBoundingClientRect())
    change(() => {
      setReport(found)
      setError('')
      window.scrollTo(0, 0)
    })
  }
  async function load(file?: File) {
    if (!file || busy) return
    setBusy(true)
    setProgress(0)
    setError('')
    try {
      const value = await readImage(file, mode === 'qr', setProgress)
      if (mounted.current) setText(value)
    } catch (e) {
      const reason = (e as Error).message
      setError(reason === 'size' || reason === 'type' ? reason : mode === 'qr' ? 'qr' : 'ocr')
    } finally {
      setBusy(false)
    }
  }
  // Only handle a deliberate paste on an empty image tab. Never read the clipboard in the background.
  useEffect(() => {
    if (!image || text || busy || report) return
    function pasted(event: ClipboardEvent) {
      const file = event.clipboardData?.files[0]
      if (!file) return
      event.preventDefault()
      void load(file)
    }
    window.addEventListener('paste', pasted)
    return () => window.removeEventListener('paste', pasted)
  }, [mode, text, busy, report])
  async function paste() {
    const field = input.current
    try {
      const value = await navigator.clipboard.readText()
      if (!field || field !== input.current || field.value) return
      if (value.length > LIMIT) throw new Error('size')
      if (!value) throw new Error('paste')
      setText(value)
      setError('')
    } catch (e) {
      if (!field || field !== input.current || field.value) return
      setError((e as Error).message === 'size' ? 'size' : 'paste')
    }
    field?.focus()
  }
  function backToEditor(clear: boolean) {
    tint('calm')
    change(
      () => {
        if (clear) reset()
        else setReport(undefined)
      },
      () => input.current?.focus(),
    )
  }
  return (
    <div className="scanner">
      {report ? (
        <Result
          report={report}
          text={text}
          mode={mode}
          reset={() => backToEditor(true)}
          edit={() => backToEditor(false)}
        />
      ) : (
        <div className="tool wrap">
          <div
            className="scan"
            role="group"
            aria-label={t(
              'Que voulez-vous vérifier ?',
              'شنو بغيتي تفحص؟',
              'ماذا تريد أن تفحص؟',
              'What would you like to check?',
            )}
          >
            <Segments
              name="modes"
              label={t('Type de contenu', 'نوع المحتوى', 'نوع المحتوى', 'Content type')}
              items={modes.map((_, i) => t(...labels[i]))}
              value={modes.indexOf(mode)}
              onChange={(i) => {
                if (modes[i] !== mode) reset(modes[i])
              }}
              disabled={busy}
            />
            {image && (
              <input
                hidden
                type="file"
                ref={picker}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  load(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            )}
            {choosing ? (
              <button
                className={'drop' + (drag ? ' drag' : '')}
                disabled={busy}
                onClick={() => picker.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDrag(true)
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDrag(false)
                  load(e.dataTransfer.files[0])
                }}
              >
                {busy ? <LoaderCircle className="spin" /> : <UploadCloud />}
                <b>
                  {busy
                    ? t(
                        'Lecture sur votre appareil…',
                        'كنقراو الصورة فجهازك…',
                        'جارٍ التحليل على جهازك…',
                        'Reading on your device…',
                      )
                    : mode === 'qr'
                      ? t(
                          'Choisir une image du QR code',
                          'اختار تصويرة الكود',
                          'اختر صورة الرمز',
                          'Choose a QR image',
                        )
                      : t(
                          'Déposer ou choisir une capture',
                          'اختار تصويرة للشاشة',
                          'اختر لقطة شاشة أو اسحبها هنا',
                          'Drop a screenshot here or choose a file',
                        )}
                </b>
                {busy ? (
                  <progress
                    aria-label={t('Lecture', 'القراءة', 'القراءة', 'Reading')}
                    value={progress || undefined}
                    max={1}
                  />
                ) : (
                  <small>
                    {t(
                      'JPG, PNG ou WebP · 6 Mo max. · Collage possible',
                      'JPG، PNG ولا WebP · حتى 6 ميغا · تقدر تلصق الصورة',
                      'JPG أو PNG أو WebP · حتى 6 ميغابايت · يمكنك لصق الصورة',
                      'JPG, PNG or WebP up to 6 MB. You can also paste an image.',
                    )}
                  </small>
                )}
              </button>
            ) : (
              <>
                {image && (
                  <p className="fine">
                    {t(
                      'Vérifiez le texte extrait et corrigez les erreurs avant l’analyse.',
                      'راجع النص وصلّح الغلط قبل الفحص.',
                      'راجع النص المستخرج وصحح الأخطاء قبل الفحص.',
                      'Check the extracted text for mistakes before you scan.',
                    )}
                  </p>
                )}
                <div className="field">
                  <textarea
                    key={mode}
                    ref={input}
                    // An empty field takes the direction of the page, so its hint starts where the reader starts.
                    dir={text ? 'auto' : undefined}
                    rows={3}
                    aria-label={t(...labels[modes.indexOf(mode)])}
                    aria-invalid={Boolean(issue)}
                    aria-describedby={issue ? 'input-issue' : undefined}
                    inputMode={link ? 'url' : 'text'}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    placeholder={
                      link
                        ? t(
                            'Collez le lien à vérifier ici…',
                            'لسق اللينك هنا…',
                            'ألصق الرابط هنا…',
                            'Paste a web address here',
                          )
                        : t(
                            'Collez ici un SMS, un message WhatsApp ou un e-mail suspect…',
                            'لسق هنا شي ميساج مشكوك فيه من واتساب ولا SMS ولا إيميل…',
                            'ألصق هنا رسالة نصية أو رسالة واتساب أو بريدًا مشبوهًا…',
                            'Paste a text message, email or chat here…',
                          )
                    }
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value)
                      setError('')
                    }}
                    onKeyDown={(e) => {
                      if (
                        !e.nativeEvent.isComposing &&
                        e.key === 'Enter' &&
                        (e.ctrlKey || e.metaKey || link)
                      ) {
                        e.preventDefault()
                        run()
                      }
                    }}
                  />
                </div>
              </>
            )}
            {issue && (
              <p id="input-issue" role="alert" className="error">
                <TriangleAlert />
                {t(...(errors[issue] ?? errors.ocr))}
              </p>
            )}
            <div className="scanBar">
              {!choosing && (
                <>
                  {text ? (
                    <button className="paste" onClick={() => reset(mode)}>
                      <X />
                      {t('Effacer', 'مسح', 'مسح', 'Clear')}
                    </button>
                  ) : (
                    <button className="paste" onClick={paste}>
                      <ClipboardPaste />
                      {t('Coller', 'لسق', 'لصق', 'Paste')}
                    </button>
                  )}
                  {text.length > LIMIT * 0.8 && (
                    <span className={'limit' + (text.length > LIMIT ? ' over' : '')} dir="ltr">
                      {text.length} / {LIMIT}
                    </span>
                  )}
                </>
              )}
              <button className="primary" ref={send} disabled={busy || text.length > LIMIT} onClick={run}>
                {choosing
                  ? t('Choisir une image', 'اختار تصويرة', 'اختر صورة', 'Choose image')
                  : t('Analyser', 'فحص', 'افحص الآن', 'Scan now')}
              </button>
            </div>
          </div>
          <div className="under">
            {!image && (
              <div className="samples">
                <span>{t('Exemples', 'أمثلة', 'أمثلة', 'Try an example')}</span>
                {examples.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      reset(
                        mode,
                        link
                          ? [
                              'https://parcel.example/track',
                              'http://traffic-fine.example/',
                              'https://jobs.example@offers.example',
                            ][i]
                          : ex.text[locale],
                      )
                      input.current?.focus()
                    }}
                  >
                    {link ? t(...linkLabels[i]) : t(...ex.name)}
                  </button>
                ))}
              </div>
            )}
            <Privacy />
          </div>
        </div>
      )}
    </div>
  )
}
// Six common situations. Each one opens in place.
function Guides({ home = false }: { home?: boolean }) {
  const t = useWords()
  const id = useId()
  const [open, set] = useState<number>()
  // Under the home page's own heading the rows are one level lower than on the guide page.
  const Title = home ? 'h3' : 'h2'
  return (
    <section className="guides wrap">
      {home && (
        <div className="sectionHead">
          <h2>{t('Radar des arnaques', 'رادار النصب', 'رادار الاحتيال', 'Common scams')}</h2>
          <a className="text" href="#radar">
            {t('Tout voir', 'شوف كلشي', 'عرض الكل', 'View all')}
          </a>
        </div>
      )}
      <div className="cards">
        {guides.slice(0, home ? 3 : undefined).map((g, i) => {
          const shown = open === i
          return (
            <div className="guide" key={i} data-open={shown ? '' : undefined}>
              <Title className="row">
                <button
                  aria-expanded={shown}
                  aria-controls={id + i}
                  onClick={() => set(shown ? undefined : i)}
                >
                  <span className="name">{t(...g.title)}</span>
                  <small>{t(...g.summary)}</small>
                  <Plus className="toggle" />
                </button>
              </Title>
              <div className="more" id={id + i} inert={!shown}>
                <div>
                  <Tip>
                    <p>{t(...g.tip)}</p>
                  </Tip>
                  <div className="actions">
                    <Share text={t(...g.title) + ' · ' + t(...g.tip)} />
                    {g.url && (
                      <a className="text" href={g.url} target="_blank" rel="noreferrer">
                        FTC <ExternalLink />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
function Home() {
  const t = useWords()
  return (
    <>
      <section className="hero">
        <div className="intro wrap">
          <h1>{t(...tagline)}</h1>
          <p>
            {t(
              'Repérez les arnaques avant de cliquer, payer ou répondre.',
              'عرف النصب قبل ما تكليكي، تخلص ولا تجاوب.',
              'اكتشف مؤشرات الاحتيال قبل الضغط أو الدفع أو الرد.',
              'Spot suspicious messages, links and QR\u00a0codes before you reply or send money.',
            )}
          </p>
        </div>
        <Scanner />
      </section>
      <div className="after sheet">
        <Key />
        <Guides home />
      </div>
    </>
  )
}
function Trade() {
  const t = useWords()
  const [choice, select] = useState(0)
  const [answers, set] = useState<(boolean | undefined)[]>([])
  const questions = [...checks[choice].questions, lastCheck]
  const done = questions.every((_, i) => answers[i] !== undefined)
  const missing = questions.filter((_, i) => answers[i] === false)
  return (
    <article className="panel wrap">
      <Segments
        name="choices"
        label={t(...heads.trade[0])}
        items={checks.map((c) => t(...c.name))}
        value={choice}
        onChange={(i) => {
          if (choice !== i) {
            select(i)
            set([])
          }
        }}
      />
      <div className="split">
        <div>
          {questions.map((q, i) => (
            <div className="question" role="group" aria-label={t(...q)} key={i}>
              <p>{t(...q)}</p>
              <div className="pair">
                {[true, false].map((ok) => (
                  <button
                    key={String(ok)}
                    aria-pressed={answers[i] === ok}
                    onClick={() => {
                      const next = answers.slice()
                      next[i] = ok
                      set(next)
                    }}
                  >
                    {ok
                      ? t('Oui', 'إيه', 'نعم', 'Yes')
                      : t('Non ou incertain', 'لا أو ما متأكدش', 'لا أو غير متأكد', 'No or unsure')}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside>
          <Tip
            live
            icon={missing.length ? TriangleAlert : done ? CircleCheck : undefined}
            tone={missing.length ? 'warn' : done ? 'ok' : 'plain'}
          >
            <p>
              {missing.length
                ? t(
                    'Suspendez la transaction. Vérifiez chaque point marqué « Non ou incertain » avant de continuer.',
                    'وقف المعاملة وتأكد من كل حاجة جاوبتي عليها بلا ولا ما متأكدش.',
                    'أوقف المعاملة وتحقق من كل بند أجبته بلا أو غير متأكد.',
                    'Pause the transaction. Verify each item marked “No or unsure” before proceeding.',
                  )
                : done
                  ? t(
                      'Les trois points sont vérifiés selon vos réponses. Cela ne garantit pas la fiabilité de l’offre.',
                      'حسب الأجوبة ديالك تأكدتي من التلاتة. هادشي ما كيضمنش بلي العرض مضمون.',
                      'اكتملت البنود الثلاثة حسب إجاباتك. هذا لا يضمن موثوقية العرض.',
                      'You confirmed all three checks. That does not guarantee the offer is legitimate.',
                    )
                  : t(
                      'Répondez aux trois questions avant de vous engager.',
                      'جاوب على تلاتة ديال الأسئلة قبل أي قرار.',
                      'أجب عن الأسئلة الثلاثة قبل اتخاذ قرار.',
                      'Answer all three questions before you commit.',
                    )}
            </p>
          </Tip>
          <div className="actions">
            <button className="text" onClick={() => set([])}>
              <RotateCcw />
              {t('Recommencer', 'عاود', 'ابدأ مجددًا', 'Start over')}
            </button>
            <a href="#sos" className="text">
              {t('J’ai déjà payé', 'راه خلصت', 'دفعت بالفعل', 'I already paid')}
            </a>
          </div>
        </aside>
      </div>
    </article>
  )
}
const quiz: { question: Words; options: Words[]; correct: number; guide: number }[] = [
  {
    question: [
      'Une personne vous appelle « de la banque » et demande le code reçu par SMS. Que faites-vous ?',
      'عيط ليك شي واحد قال من البنك وبغا الكود اللي وصلك. شنو تدير؟',
      'اتصل شخص يدّعي أنه من البنك وطلب رمز الرسالة. ماذا تفعل؟',
      'A caller claiming to be from your bank asks for a code sent to your phone. What do you do?',
    ],
    options: [
      ['Je lui lis le code.', 'نقرا ليه الكود.', 'أقرأ له الرمز.', 'Read the code to the caller.'],
      [
        'Je raccroche et je rappelle ma banque.',
        'نسد ونعاود نعيط للبنك.',
        'أنهي المكالمة وأتصل بالبنك.',
        'Hang up and call my bank myself.',
      ],
    ],
    correct: 1,
    guide: 1,
  },
  {
    question: [
      'Un SMS réclame des frais pour un colis que vous attendez. Que vérifiez-vous ?',
      'ميساج كيطلب مصاريف على كولي كتسناه. شنو تدير؟',
      'رسالة تطلب مصاريف مقابل طرد تنتظره. ماذا تتحقق منه؟',
      'A text asks for a small fee to deliver a parcel you expect. What do you check?',
    ],
    options: [
      [
        'Le suivi dans ma commande originale.',
        'نشوف التتبع فالطلب ديالي.',
        'التتبع في طلبي الأصلي.',
        'The tracking details in my original order.',
      ],
      [
        'La page envoyée par SMS.',
        'نشوف الصفحة اللي فالميساج.',
        'الصفحة الواردة في الرسالة.',
        'The page linked in the message.',
      ],
    ],
    correct: 0,
    guide: 2,
  },
  {
    question: [
      'On vous propose un appartement à bon prix, avec une avance pour réserver la visite.',
      'لقّيتي دار بثمن زوين وبغاو تسبيق باش تشوفها.',
      'شقة بسعر جيد مع طلب عربون لحجز الزيارة.',
      'A landlord offers a bargain apartment and wants a deposit before you can view it. What do you do?',
    ],
    options: [
      ['J’envoie une petite somme.', 'نصيفط غير شوية.', 'أرسل مبلغًا صغيرًا.', 'Send a small amount.'],
      [
        'Je demande à visiter avant tout paiement.',
        'نطلب نشوفها قبل الخلاص.',
        'أطلب معاينة الشقة قبل الدفع.',
        'Ask to see the apartment before paying.',
      ],
    ],
    correct: 1,
    guide: 4,
  },
]
function Family() {
  const t = useWords()
  const [index, set] = useState(0)
  const [answers, answer] = useState<number[]>([])
  const item = quiz[index]
  if (!item)
    return (
      <article className="panel wrap center">
        <h2>
          <span>{t('Quiz terminé', 'ساليتي الأسئلة', 'انتهى الاختبار', 'Quiz complete')}</span>
          <bdi dir="ltr">
            {answers.filter((a, i) => quiz[i].correct === a).length} / {quiz.length}
          </bdi>
        </h2>
        <Tip>
          <p>{t(...nextStep)}</p>
        </Tip>
        <div className="actions">
          <Share text={t(...nextStep)} />
          <button
            className="primary"
            onClick={() => {
              set(0)
              answer([])
            }}
          >
            {t('Rejouer', 'عاود', 'إعادة الاختبار', 'Try again')}
            <RotateCcw />
          </button>
        </div>
      </article>
    )
  const done = answers[index] !== undefined
  const tip = t(...guides[item.guide].tip)
  return (
    <article className="panel wrap family split">
      <div>
        <p className="steps">
          {quiz.map((_, i) => (
            <span key={i} className={i <= index ? 'filled' : ''} />
          ))}
          {t('Question', 'السؤال', 'السؤال', 'Question')} {index + 1} / {quiz.length}
        </p>
        <h2>{t(...item.question)}</h2>
      </div>
      <div>
        {item.options.map((o, i) => {
          const right = done && i === item.correct
          const wrong = !right && answers[index] === i
          return (
            <button
              disabled={done}
              className={'option ' + (right ? 'right' : wrong ? 'wrong' : '')}
              key={i}
              onClick={() => answer([...answers, i])}
            >
              <b>{'AB'[i]}</b>
              {t(...o)}
              {right && <Check />}
              {wrong && <X />}
            </button>
          )
        })}
        {done && (
          <>
            <Tip live>
              <p>{tip}</p>
            </Tip>
            <div className="actions">
              <Share key={index} text={tip} />
              <button className="primary" onClick={() => set(index + 1)}>
                {t('Continuer', 'كمّل', 'متابعة', 'Continue')}
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
function Rescue() {
  const t = useWords()
  const [choice, select] = useState(0)
  const [done, set] = useState<string[]>([])
  const steps = rescue[choice].steps.map((step, i) => ({ id: choice + '-' + i, step }))
  const count = steps.filter(({ id }) => done.includes(id)).length
  return (
    <article className="panel wrap rescue">
      <Segments
        name="choices"
        label={t(...heads.sos[0])}
        items={rescue.map((v) => t(...v.name))}
        value={choice}
        onChange={select}
      />
      <div className="split">
        <div>
          {steps.map(({ id, step }) => (
            <label className="step" key={id}>
              <input
                type="checkbox"
                checked={done.includes(id)}
                onChange={(e) => set(e.target.checked ? [...done, id] : done.filter((v) => v !== id))}
              />
              <span>{t(...step)}</span>
            </label>
          ))}
        </div>
        <aside>
          <div className="tally">
            <b>{t('Étapes faites', 'الخطوات اللي درتي', 'الخطوات المنجزة', 'Steps done')}</b>
            <bdi dir="ltr">
              {count} / {steps.length}
            </bdi>
            <progress
              aria-label={t('Étapes faites', 'الخطوات اللي درتي', 'الخطوات المنجزة', 'Steps done')}
              value={count}
              max={steps.length}
            />
          </div>
          <div className="actions">
            <button className="text" onClick={() => set([])}>
              <RotateCcw />
              {t('Réinitialiser', 'عاود', 'إعادة الضبط', 'Reset')}
            </button>
            <a href={source} target="_blank" rel="noreferrer" className="text">
              {t('Guide anti-hameçonnage', 'دليل ضد التصيد', 'دليل مكافحة التصيد', 'Phishing guide')}
              <ExternalLink />
            </a>
          </div>
        </aside>
      </div>
    </article>
  )
}
function Details() {
  const t = useWords()
  return (
    <article className="panel wrap details">
      <section>
        <h2>
          {t(
            'Ce qui reste sur votre appareil',
            'شنو كيبقى فجهازك',
            'ما يبقى على جهازك',
            'What stays on your device',
          )}
        </h2>
        <div>
          <p>
            {t(
              'Les textes, captures et QR codes sont traités dans votre navigateur. AMAN ne stocke aucun historique de vos analyses. Seuls la langue et le thème choisis sont enregistrés.',
              'الميساجات والتصاور وكود QR كيتقراو فالمتصفح. أمان ما كيخبي حتى فحص، كيحفظ غير اللغة والوضع اللي اخترتي.',
              'تعالج النصوص والصور ورموز QR في متصفحك. لا يحتفظ أمان بسجل الفحوصات، ويحفظ فقط اللغة ومظهر الواجهة.',
              'AMAN checks messages, images and QR codes in your browser. It saves only your language and theme, never your scan history.',
            )}
          </p>
          <p>
            {t(
              'Masquez les données sensibles avant l’analyse. Le bouton Coller lit le presse-papiers à votre demande. Copier le conseil y place uniquement un conseil générique.',
              'خبي المعلومات الحساسة قبل الفحص. زر لصق كيقرا اللي نسختي غير ملي كتضغط عليه. نسخ النصيحة كينسخ غير نصيحة عامة.',
              'أخفِ البيانات الحساسة أولًا. يقرأ زر اللصق الحافظة بطلبك، وينسخ زر النصيحة إرشادًا عامًا فقط.',
              'Remove sensitive details first. Paste reads your clipboard only on request. Copy advice copies general guidance without your message.',
            )}
          </p>
        </div>
      </section>
      <section>
        <h2>
          {t('Comment lire les résultats', 'كيفاش تفهم النتيجة', 'فهم النتائج', 'Understanding the results')}
        </h2>
        <div>
          <p>
            {t(
              'Des règles recherchent des formulations et des indices dans les adresses. Les liens ne sont pas visités. Il n’y a ni recherche de réputation en direct ni vérification d’identité. La lecture automatique des images peut être incomplète.',
              'قواعد كيقلبو على كلمات وعلامات فالروابط بلا ما يفتحوها. ما كاينش بحث مباشر على السمعة ولا تأكيد الهوية. القراءة ديال الصور تقدر تكون ناقصة.',
              'تبحث القواعد عن عبارات وعلامات في العناوين دون فتح الروابط. لا يوجد فحص مباشر للسمعة أو الهوية. قد تكون قراءة الصور ناقصة.',
              'AMAN checks phrases and web addresses against a set of rules. It does not open links or check live reputation. Image recognition can make mistakes.',
            )}
          </p>
          <p>{t(...caution)}</p>
          <a className="text" href="https://github.com/walidchy/aman" rel="noreferrer" target="_blank">
            GitHub <ExternalLink />
          </a>
        </div>
      </section>
    </article>
  )
}
const heads: Record<Exclude<Page, 'scan'>, [Words, Words]> = {
  trade: [
    ['Avant de payer', 'قبل ما تخلص', 'قبل الدفع', 'Before you pay'],
    [
      'Vérifiez les points essentiels de votre transaction.',
      'تأكد من الحوايج المهمة فالمعاملة ديالك.',
      'راجع النقاط الأساسية لمعاملتك.',
      'Review the details of your transaction.',
    ],
  ],
  radar: [
    ['Radar des arnaques', 'رادار النصب', 'رادار الاحتيال', 'Scam guide'],
    [
      'Six situations courantes et les bons réflexes à adopter.',
      'ستة أمثلة باش تعرف النصب. هاد الدليل ماشي تتبع مباشر.',
      'ست حالات للتوعية. هذا دليل تحريري ولا يقدّم تتبعًا لحظيًا.',
      'Explore six common situations and how to respond.',
    ],
  ],
  family: [
    ['Le quiz en famille', 'اختبر راسك مع العائلة', 'اختبار العائلة', 'Test your instincts'],
    [
      'Trois situations à résoudre ensemble. Partagez les bons réflexes.',
      'ثلاثة مواقف تجاوبو عليها مجموعين. شارك النصائح مع العائلة.',
      'ثلاثة مواقف تحلّونها معًا. شاركوا النصائح المفيدة.',
      'Three everyday situations. Choose what you would do and see why.',
    ],
  ],
  sos: [
    ['Que faire maintenant ?', 'شنو تدير دابا؟', 'ماذا تفعل الآن؟', 'What should I do now?'],
    [
      'Choisissez votre situation. Ce guide ne contacte aucun service à votre place.',
      'اختار الحالة ديالك. هاد الدليل ما كيتاصل بحتى جهة بلاصتك.',
      'اختر حالتك. لا يتصل هذا الدليل بأي جهة نيابة عنك.',
      'Choose what happened. These steps do not contact anyone on your behalf.',
    ],
  ],
  privacy: [
    ['Votre vie privée', 'الخصوصية ديالك', 'خصوصيتك', 'Your privacy'],
    [
      'Comprendre le fonctionnement et les limites d’AMAN.',
      'عرف كيفاش كيخدم أمان وشنو الحدود ديالو.',
      'تعرّف على طريقة عمل أمان وحدوده.',
      'How AMAN checks content and what it cannot verify.',
    ],
  ],
}
const views = { trade: Trade, radar: Guides, family: Family, sos: Rescue, privacy: Details }
function Sub({ page }: { page: Exclude<Page, 'scan'> }) {
  const t = useWords()
  const View = views[page]
  return (
    <section className="page">
      <div className="intro wrap">
        <h1>{t(...heads[page][0])}</h1>
        <p>{t(...heads[page][1])}</p>
      </div>
      <div className="sheet">
        <View />
      </div>
    </section>
  )
}
function route() {
  const hash = location.hash.slice(1) as Page
  return pages.includes(hash) ? hash : 'scan'
}
function App() {
  const [page, setPage] = useState(route)
  const [lang, setLang] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('aman.lang')
      return saved && /^[0-3]$/.test(saved) ? (Number(saved) as Locale) : 3
    } catch {
      return 3
    }
  })
  useEffect(() => {
    function go() {
      change(() => {
        setPage(route())
        window.scrollTo(0, 0)
      })
    }
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])
  useEffect(() => {
    document.documentElement.dir = lang === 1 || lang === 2 ? 'rtl' : 'ltr'
    document.documentElement.lang = codes[lang]
    document.title = 'AMAN · ' + (page === 'scan' ? tagline[lang] : nav[pages.indexOf(page)][lang])
    try {
      localStorage.setItem('aman.lang', String(lang))
    } catch {}
  }, [lang, page])
  return (
    <Language.Provider value={lang}>
      <Wall />
      <Header page={page} setLang={setLang} />
      <main>{page === 'scan' ? <Home key={page} /> : <Sub key={page} page={page} />}</main>
      <footer>
        <div className="wrap">
          <Logo />
          <div>
            <a href="#privacy">{nav[5][lang]}</a>
            <a href="https://github.com/walidchy/aman" target="_blank" rel="noreferrer">
              GitHub <ExternalLink />
            </a>
          </div>
        </div>
      </footer>
    </Language.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
