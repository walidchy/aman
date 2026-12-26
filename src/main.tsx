import { useEffect, useLayoutEffect, useState, createContext, useContext, useRef } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  ScanLine,
  Sun,
  Moon,
  Clock3,
  Banknote,
  KeyRound,
  Gift,
  Monitor,
  FileWarning,
  MessageSquareText,
  Globe2,
  ChevronDown,
  Link2,
  Image as Picture,
  QrCode,
  Clipboard,
  LockKeyhole,
  LifeBuoy,
  Handshake,
  UsersRound,
  Radar,
  Package,
  Landmark,
  CarFront,
  BriefcaseBusiness,
  House,
  IdCard,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  UploadCloud,
  LoaderCircle,
  ShieldAlert,
  ShieldQuestion,
  TriangleAlert,
  ArrowLeft,
  X,
  RotateCcw,
  ShieldCheck,
  ExternalLink,
  Info,
  HeartHandshake,
  Lightbulb,
  Trash2,
  BookOpenText,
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
import { inspect, LIMIT, type Mode, type Report } from './engine.ts'
import { readImage } from './readImage.ts'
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
const icons = [ScanLine, Handshake, Radar, UsersRound, LifeBuoy]
const guideIcons = [CarFront, Landmark, Package, IdCard, House, BriefcaseBusiness]
const tradeIcons = [Package, House, BriefcaseBusiness, Landmark]
const modes: Mode[] = ['message', 'link', 'image', 'qr']
const labels: Words[] = [
  ['Message', 'ميساج', 'رسالة', 'Message'],
  ['Lien', 'لينك', 'رابط', 'Link'],
  ['Capture', 'تصويرة', 'صورة', 'Screenshot'],
  ['QR code', 'كود QR', 'رمز QR', 'QR code'],
]
const modeIcons = [MessageSquareText, Link2, Picture, QrCode]
const tagline: Words = ['Un doute ? Vérifiez.', 'شكّيتي؟ تأكّد.', 'لديك شكّ؟ تحقّق.', 'Check before you click.']
function Logo() {
  return (
    <a className="logo" href="#scan" dir="ltr">
      <img src={import.meta.env.BASE_URL + 'aman.svg'} alt="" />
      AMAN
    </a>
  )
}
function ThemeButton() {
  const t = useWords()
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'night'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#ffffff' : '#111a2c')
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
        const change = () => flushSync(() => setLight(!light))
        if ('startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          document.startViewTransition(change)
        else change()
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
          {pages.slice(0, 4).map((p, i) => {
            const Icon = icons[i]
            return (
              <a key={p} href={'#' + p} aria-current={page === p ? 'page' : undefined}>
                <Icon />
                {nav[i][l]}
              </a>
            )
          })}
        </nav>
        <div className="tools">
          <ThemeButton />
          <label className="language">
            <Globe2 />
            <b>{['FR', 'دارجة', 'عربي', 'EN'][l]}</b>
            <ChevronDown size={14} />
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
            <LifeBuoy />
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
const reasonIcons: Partial<Record<Report['signals'][number], typeof Link2>> = {
  rush: Clock3,
  pay: Banknote,
  secret: KeyRound,
  prize: Gift,
  remote: Monitor,
  file: FileWarning,
  card: IdCard,
  trap: TriangleAlert,
  control: TriangleAlert,
  unsafe: TriangleAlert,
}
function Result({ report, reset, edit }: { report: Report; reset: () => void; edit: () => void }) {
  const t = useWords()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  const related = report.guide === undefined ? undefined : guides[report.guide]
  const high = report.level === 'stop'
  const Icon = high ? ShieldAlert : ShieldQuestion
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
      <div className="sectionHead">
        <button className="text" onClick={edit}>
          <ArrowLeft />
          {t('Modifier', 'بدّل', 'تعديل', 'Edit')}
        </button>
        <button className="text" onClick={reset}>
          <RotateCcw />
          {t('Nouvelle analyse', 'فحص جديد', 'فحص جديد', 'New scan')}
        </button>
      </div>
      <div className="summary">
        {' '}
        <div className="verdict">
          <Icon />
          <div>
            <h2 tabIndex={-1} ref={heading}>
              {t(...levels[report.level])}
            </h2>
            <p>{advice}</p>
          </div>
        </div>
        {report.hosts.length > 0 && (
          <div className="hosts">
            <b>
              {t(
                'Hôtes détectés, sans ouvrir les liens',
                'المواقع اللي لقينا بلا ما نفتحوها',
                'أسماء المضيفين دون فتح الروابط',
                'Domains found without opening links',
              )}
            </b>
            {report.hosts.map((host) => (
              <code key={host} dir="ltr">
                {host}
              </code>
            ))}
          </div>
        )}
        <p className="fine">{t(...caution)}</p>
        <div className="actions">
          <Share text={'AMAN · ' + (related ? t(...related.tip) : advice)} />
          <a href="#sos" className="sos">
            <LifeBuoy />
            {t('J’ai déjà agi', 'درت شي خطوة', 'سبق أن تصرفت', 'I already took action')}
          </a>
        </div>
      </div>
      <section className="findings">
        {report.signals.length > 0 && (
          <>
            <h3>
              {t('Ce qui mérite votre attention', 'رد بالك من هادشي', 'ما يستدعي انتباهك', 'What we found')}
            </h3>
            <ul className="reasons">
              {report.signals.map((key) => {
                const Symbol = reasonIcons[key] ?? Link2
                return (
                  <li key={key}>
                    <span>
                      <Symbol />
                    </span>
                    <div>
                      {t(...signals[key])}
                      {report.hosts.length > 1 &&
                        report.affected[key]?.map((host) => (
                          <code className="affected" dir="ltr" key={host}>
                            {host}
                          </code>
                        ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {related && (
          <div className="tip related">
            <Lightbulb />
            <div>
              <b>
                {t('Conseil associé', 'نصيحة ليك', 'نصيحة مرتبطة', 'Next step')} · {t(...related.title)}
              </b>
              <p>{t(...related.tip)}</p>
            </div>
          </div>
        )}
        {!report.signals.length && (
          <div className="tip">
            <Info />
            <p>
              {t(
                'AMAN repère certains indices dans le texte. L’identité de l’expéditeur reste à vérifier.',
                'أمان كيقلب على علامات فالنص. خاصك تتأكد من هوية اللي صيفط الميساج.',
                'يبحث أمان عن مؤشرات في النص. تحقّق من هوية المرسل.',
                'These checks only cover known warning signs. Verify the sender independently.',
              )}
            </p>
          </div>
        )}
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
  const mounted = useRef(true)
  const image = mode === 'image' || mode === 'qr'
  const link = mode === 'link'
  useEffect(
    () => () => {
      mounted.current = false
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
    if (image && !text) {
      picker.current?.click()
      return
    }
    try {
      setReport(inspect(text, mode))
      setError('')
      window.scrollTo(0, 0)
    } catch (e) {
      setError((e as Error).message)
      input.current?.focus()
    }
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
      if (document.querySelector('dialog[open]')) return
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
    if (clear) reset()
    else setReport(undefined)
    requestAnimationFrame(() => input.current?.focus())
  }
  return (
    <div className="scanner">
      {report ? (
        <Result report={report} reset={() => backToEditor(true)} edit={() => backToEditor(false)} />
      ) : (
        <>
          <div className="scan">
            <h2>
              {t(
                'Que voulez-vous vérifier ?',
                'شنو بغيتي تفحص؟',
                'ماذا تريد أن تفحص؟',
                'What would you like to check?',
              )}
            </h2>
            <div
              className="modes"

              role="group"
              aria-label={t('Type de contenu', 'نوع المحتوى', 'نوع المحتوى', 'Content type')}
            >
              {modes.map((m, i) => {
                const Icon = modeIcons[i]
                return (
                  <button
                    key={m}
                    disabled={busy}
                    aria-pressed={mode === m}
                    onClick={() => {
                      if (m !== mode) reset(m)
                    }}
                  >
                    <Icon />
                    {t(...labels[i])}
                  </button>
                )
              })}
            </div>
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
            {image && !text ? (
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
                    dir="auto"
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
                  <div className="fieldBar">
                    {text ? (
                      <button className="paste" onClick={() => reset(mode)}>
                        <Trash2 />
                        {t('Effacer', 'مسح', 'مسح', 'Clear')}
                      </button>
                    ) : (
                      <button className="paste" onClick={paste}>
                        <Clipboard />
                        {t('Coller', 'لسق', 'لصق', 'Paste')}
                      </button>
                    )}
                    <span dir="ltr">
                      {text.length} / {LIMIT}
                    </span>
                  </div>
                </div>
              </>
            )}
            {issue && (
              <p id="input-issue" role="alert" className="error">
                <TriangleAlert />
                {t(...(errors[issue] ?? errors.ocr))}
              </p>
            )}
            <div className="actions">
              <button className="primary" disabled={busy || text.length > LIMIT} onClick={run}>
                <ScanLine />
                {image && !text
                  ? t('Choisir une image', 'اختار تصويرة', 'اختر صورة', 'Choose image')
                  : t('Analyser', 'فحص', 'افحص الآن', 'Scan now')}
              </button>
              <Privacy />
            </div>
          </div>
          {!image && (
            <div className="samples">
              <span>{t('Exemples', 'أمثلة', 'أمثلة', 'Try an example')}</span>
              {examples.map((ex, i) => {
                const Icon = [Package, Landmark, BriefcaseBusiness][i]
                return (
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
                    <Icon />
                    {link ? t(...linkLabels[i]) : t(...ex.name)}
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
function RadarCards({ home = false }: { home?: boolean }) {
  const t = useWords()
  const [active, set] = useState<number>()
  const dialog = useRef<HTMLDialogElement>(null)
  const current = active === undefined ? null : guides[active]
  useEffect(() => {
    if (current) dialog.current?.showModal()
  }, [current])
  return (
    <section className="radarBlock">
      {home && (
        <div className="sectionHead">
          <h2>
            <Radar />
            {t('Radar des arnaques', 'رادار النصب', 'رادار الاحتيال', 'Common scams')}
          </h2>
          <a className="text" href="#radar">
            {t('Tout voir', 'شوف كلشي', 'عرض الكل', 'View all')}
          </a>
        </div>
      )}
      <div className="cards">
        {guides.slice(0, home ? 3 : undefined).map((g, i) => {
          const Icon = guideIcons[i]
          return (
            <button className="guide" key={i} onClick={() => set(i)}>
              <div className="graphic">
                <Icon />
              </div>
              <div>
                <small>{t(...g.tag)}</small>
                <h3>{t(...g.title)}</h3>
              </div>
              <ChevronRight />
              {!home && <p>{t(...g.summary)}</p>}
            </button>
          )
        })}
      </div>
      <dialog
        ref={dialog}
        onClose={() => set(undefined)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
        aria-labelledby="reading"
      >
        {current && (
          <div className="dialogBody">
            <button
              className="close"
              aria-label={t('Fermer', 'سد', 'إغلاق', 'Close')}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <div className="graphic">
              <Radar />
            </div>
            <h2 id="reading">{t(...current.title)}</h2>
            <p>{t(...current.summary)}</p>
            <div className="tip">
              <Lightbulb />
              <p>{t(...current.tip)}</p>
            </div>
            <div className="actions">
              <Share text={t(...current.title) + ' · ' + t(...current.tip)} />
              {current.url && (
                <a className="text" href={current.url} target="_blank" rel="noreferrer">
                  FTC <ExternalLink />
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
function Home() {
  const t = useWords()
  return (
    <>
      <section className="hero wrap">
        <div className="intro">
          <h1>
            {t('Un doute ?', 'شكّيتي؟', 'لديك شكّ؟', 'Check before')}{' '}
            <span>{t('Vérifiez.', 'تأكّد.', 'تحقّق.', 'you click.')}</span>
          </h1>
          <p>
            {t(
              'Repérez les arnaques avant de cliquer, payer ou répondre.',
              'عرف النصب قبل ما تكليكي، تخلص ولا تجاوب.',
              'اكتشف مؤشرات الاحتيال قبل الضغط أو الدفع أو الرد.',
              'Spot suspicious messages, links and QR codes before you reply or send money.',
            )}
          </p>
          <img className="earth" src={import.meta.env.BASE_URL + 'earth.svg'} alt="" />
        </div>
        <Scanner />
      </section>
      <div className="wrap">
        <RadarCards home />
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
    <article className="sheet panel">
      <div className="choices">
        {checks.map((c, i) => {
          const Icon = tradeIcons[i]
          return (
            <button
              key={i}
              aria-pressed={i === choice}
              onClick={() => {
                if (choice !== i) {
                  select(i)
                  set([])
                }
              }}
            >
              <Icon />
              {t(...c.name)}
            </button>
          )
        })}
      </div>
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
      <div aria-live="polite" className={'tip ' + (missing.length ? 'warn' : '')}>
        {missing.length ? <TriangleAlert /> : <ShieldCheck />}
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
      </div>
      <div className="actions">
        <button className="text" onClick={() => set([])}>
          <RotateCcw />
          {t('Recommencer', 'عاود', 'ابدأ مجددًا', 'Start over')}
        </button>
        <a href="#sos" className="text">
          {t('J’ai déjà payé', 'راه خلصت', 'دفعت بالفعل', 'I already paid')}
        </a>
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
      <article className="sheet panel center">
        <HeartHandshake className="largeIcon" />
        <h2>
          {t('Quiz terminé', 'ساليتي الأسئلة', 'انتهى الاختبار', 'Quiz complete')} ·{' '}
          {answers.filter((a, i) => quiz[i].correct === a).length} / {quiz.length}
        </h2>
        <div className="tip">
          <Lightbulb />
          <p>{t(...nextStep)}</p>
        </div>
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
    <article className="sheet panel family">
      <div className="steps">
        {quiz.map((_, i) => (
          <span key={i} className={i <= index ? 'filled' : ''} />
        ))}
      </div>
      <small>
        {t('Question', 'السؤال', 'السؤال', 'Question')} {index + 1} / {quiz.length}
      </small>
      <h2>{t(...item.question)}</h2>
      {item.options.map((o, i) => (
        <button
          disabled={done}
          className={'option ' + (done && i === item.correct ? 'right' : answers[index] === i ? 'wrong' : '')}
          key={i}
          onClick={() => answer([...answers, i])}
        >
          <b>{'AB'[i]}</b>
          {t(...o)}
          {done && i === item.correct && <Check />}
        </button>
      ))}
      {done && (
        <>
          <div className="tip" aria-live="polite">
            <Lightbulb />
            <p>{tip}</p>
          </div>
          <div className="actions">
            <Share key={index} text={tip} />
            <button className="primary" onClick={() => set(index + 1)}>
              {t('Continuer', 'كمّل', 'متابعة', 'Continue')}
            </button>
          </div>
        </>
      )}
    </article>
  )
}
function Rescue() {
  const t = useWords()
  const [choice, select] = useState(0)
  const [done, set] = useState<string[]>([])
  return (
    <article className="sheet panel rescue">
      <div className="choices">
        {rescue.map((v, i) => (
          <button key={i} aria-pressed={choice === i} onClick={() => select(i)}>
            {t(...v.name)}
          </button>
        ))}
      </div>
      {rescue[choice].steps.map((v, i) => {
        const id = choice + '-' + i
        return (
          <label className="step" key={id}>
            <input
              type="checkbox"
              checked={done.includes(id)}
              onChange={(e) => set(e.target.checked ? [...done, id] : done.filter((v) => v !== id))}
            />
            <span>{t(...v)}</span>
          </label>
        )
      })}
      <div className="actions">
        <a href={source} target="_blank" rel="noreferrer" className="text">
          <BookOpenText />
          {t('Guide anti-hameçonnage', 'دليل ضد التصيد', 'دليل مكافحة التصيد', 'Phishing guide')}
          <ExternalLink />
        </a>
        <button className="text" onClick={() => set([])}>
          <RotateCcw />
          {t('Réinitialiser', 'عاود', 'إعادة الضبط', 'Reset')}
        </button>
      </div>
    </article>
  )
}
function Details() {
  const t = useWords()
  return (
    <article className="sheet panel details">
      <h2>
        <LockKeyhole />
        {t(
          'Ce qui reste sur votre appareil',
          'شنو كيبقى فجهازك',
          'ما يبقى على جهازك',
          'What stays on your device',
        )}
      </h2>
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
      <h2>
        <Info />
        {t('Comment lire les résultats', 'كيفاش تفهم النتيجة', 'فهم النتائج', 'Understanding the results')}
      </h2>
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
function Main({ page }: { page: Page }) {
  const t = useWords()
  if (page === 'scan') return <Home />
  const View = { trade: Trade, radar: RadarCards, family: Family, sos: Rescue, privacy: Details }[page]
  return (
    <section className={'sub ' + page + 'Page'}>
      <div className="wrap">
        <div className="intro">
          <h1>{t(...heads[page][0])}</h1>
          <p>{t(...heads[page][1])}</p>
        </div>
        <View />
        <a className="back text" href="#scan">
          <ChevronLeft />
          {t('Retour à l’analyse', 'رجع للفحص', 'العودة للفحص', 'Back to scanner')}
        </a>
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
    function change() {
      setPage(route())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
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
      <Header page={page} setLang={setLang} />
      <main>
        <Main key={page} page={page} />
      </main>
      <footer className="wrap">
        <Logo />
        <div>
          <a href="#privacy">{nav[5][lang]}</a>
          <a href="https://github.com/walidchy/aman" target="_blank" rel="noreferrer">
            GitHub <ExternalLink />
          </a>
        </div>
      </footer>
    </Language.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
