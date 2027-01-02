# AMAN

Check a suspicious message before you reply, click or pay. AMAN reads it in your browser, marks the words and addresses that deserve a second look, and gives the reason for each mark. It is available in English, French, Arabic and Darija.

[Try AMAN](https://walidchyboub.com/demos/aman/) · [Project walkthrough](https://walidchyboub.com/projects/aman/)

![A delivery message is scanned. The tiles behind the page turn from cobalt to red, spreading out from the button, and the report opens with each warning marked in the message.](docs/scan.webp)

<p>
  <img src="docs/aman.webp" width="49%" alt="The scanner in front of a wall of glazed cobalt tiles: a headline and a box to paste a message into" />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/night.webp" />
    <img src="docs/report.webp" width="49%" alt="A high-risk report. The tiles are red, three stars are filled and the marked message sits beside the reasons" />
  </picture>
</p>
<p>
  <img src="docs/payments.webp" width="24%" alt="Payments: questions to answer before paying" />
  <img src="docs/guide.webp" width="24%" alt="Scam guide: common situations that open in place" />
  <img src="docs/quiz.webp" width="24%" alt="Quiz, shown in French" />
  <img src="docs/help.webp" width="24%" alt="Get help: a checklist for someone who already paid" />
</p>
<p>
  <img src="docs/phone-home.webp" width="24%" alt="The scanner on a phone" />
  <img src="docs/phone-report.webp" width="24%" alt="A report on a phone" />
  <img src="docs/phone-arabic.webp" width="24%" alt="A report in Arabic, laid out from right to left" />
  <img src="docs/phone-night.webp" width="24%" alt="A report in Darija with the dark theme" />
</p>

## Quick start

Use Node.js 22.13 or newer and npm. On Windows, double-click `Start-AMAN.bat` after installing Node. The first launch installs dependencies and starts the development server on the loopback interface.

```sh
git clone https://github.com/walidchy/aman.git
cd aman
npm ci
npm run dev
```

Open the local URL printed by Vite. No accounts, database, API keys or GPU are required. Clipboard access needs localhost or HTTPS and browser permission. You can also paste an image directly in Screenshot or QR code. Switch between dark and light themes with the sun or moon in the header.

## Try a scenario

Select **Delivery**, then **Scan now**. The tiles behind the page take the colour of the verdict and the message comes back marked: payment words and the hurry in amber, a request for a code in red and the address in blue, with the real hostname in bold. Each mark matches a reason in the list below it, and AMAN suggests checking the original order. Switch languages to read the same result without scanning again. **Copy advice** copies only the guidance.

- **Scanner** accepts a message, web address, screenshot or QR code image. Correct extracted text before running a check.
- **Payments** covers online shopping, rentals, job offers and banking. A missing check gives a concrete reason to pause.
- **Scam guide** explains six common scenarios and ways to verify a request.
- **Quiz** offers a three-question quiz and reusable advice.
- **Get help** provides a checklist for someone who already paid, shared a code or opened a link. It does not place a call or file a report.

## How it works

1. The React UI accepts up to 4,000 characters or one JPEG, PNG or WebP file up to 6 MiB. The image pipeline scales the longest edge to at most 2,000 pixels. jsQR decodes QR images. Tesseract.js reads screenshots with English, French and Arabic data in a browser worker. The OCR assets load on demand from the app’s own origin.
2. [The engine](src/engine.ts) normalizes text, looks for phrases in English, French, Arabic and Darija, in Arabic or Latin letters, and parses hostnames with the URL API. It flags patterns such as embedded credentials, shortened links and deceptive suffixes on a small set of familiar domains. It never follows a submitted link.
3. The result is a set of reasons. When several hosts appear in a message, each address warning identifies the affected hosts. A strong signal or a combination such as payment and time pressure produces a high-risk warning. Other signals prompt verification. An unrecognized message carries no assurance of safety.
4. [The marks](src/marks.ts) show where each reason sits in the text. They reuse the engine’s own rules, cover whole words, amounts and addresses, and strike out anything placed in front of a real hostname. If a phrase cannot be mapped back to the original letters, it is left unmarked. Marks have no effect on the risk level.
5. [Guide retrieval](src/match.ts) compares character trigrams with six groups of hand-written examples using binary TF-IDF and cosine similarity. It can suggest a relevant prevention tip. Similarity has no effect on the risk level.

## Design

AMAN is made in Morocco and stands in front of a wall of zellige, the glazed tilework of Fez. [The wall](src/wall.ts) is a WebGL2 fragment shader with no library behind it. It draws the eight-pointed stars, gives each tile its own lean, tone and ripple, and lights them with a lamp that leans toward the pointer. A verdict re-glazes the wall tile by tile from the button that asked for it: red for high risk, amber for a message to check, slate when no known sign is found. The star is also the logo, the risk scale and the key that ties each reason to its marks.

The wall draws only while something moves and stops when the page covers it. It stays still when the system asks for reduced motion, and a browser without WebGL2 shows a plain colour in its place. Titles sit on the glaze and everything to read or fill in sits on plain sheets, with a light and a dark theme.

Latin text is set in Host Grotesk, Arabic and Darija in Alexandria, and web addresses in Geist Mono, where similar characters are easy to tell apart. The three fonts are bundled under the SIL Open Font License.

## Privacy and limitations

The checks run in the browser. AMAN stores only language and appearance preferences in local storage. Text and image inputs stay out of the URL, analytics and persistent history. Ordinary static asset requests still reach the hosting provider. Opening a source link navigates to an external site. Remove sensitive details before using any scanner.

This is an independent educational tool. It cannot authenticate a sender, confirm an offer, detect every scam, inspect a remote site or check live reputation. Rules may flag legitimate messages or miss fraud. Tesseract can misread mixed scripts and low-resolution text. Test cases verify behavior on known examples and do not measure real-world accuracy.

## Verification and deployment

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

The browser suite checks local-only text analysis, the marked report, actual OCR, QR decoding, editing, the four additional sections, both reading directions, a 320 px layout in each language and a scanner that fits on a 1280 × 720 laptop without scrolling. Set `CHROMIUM_PATH` to use an installed Chromium binary. Run `npm run build` before browser tests to refresh the preview.

For standalone hosting, publish the contents of `dist/` on a static HTTPS server, keeping the `ocr/` directory and fonts. Serve the trained data as files without adding a second gzip transformation. For the portfolio, `npm run build:demo` creates `dist-demo/` for the fixed path `/demos/aman/`. The [portfolio refresh script](https://github.com/walidchy/Walid-Chyboub/blob/main/tools/aman.cjs) copies the bundle and captures the screenshots. Both builds include third-party notices.

## References

- [Recognizing phishing attempts](https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams)
- [Host Grotesk](https://github.com/Element-Type/HostGrotesk), [Alexandria](https://github.com/Gue3bara/Alexandria) and [Geist Mono](https://github.com/vercel/geist-font)
