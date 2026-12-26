# AMAN · أمان

Check a suspicious message before you reply, click or pay. AMAN is a browser app for people in Morocco, available in French, Moroccan Darija and Arabic.

[Try AMAN](https://walidchyboub.com/demos/aman/) · [Project walkthrough](https://walidchyboub.com/projects/aman/)

![AMAN showing the message scanner and three practice examples](docs/aman.webp)

## Quick start

Use Node.js 22.13 or newer and npm. On Windows, double-click `Start-AMAN.bat` after installing Node. The first launch installs dependencies and starts the development server on the loopback interface.

```sh
git clone https://github.com/walidchy/aman.git
cd aman
npm ci
npm run dev
```

Open the local URL printed by Vite. No accounts, database, API keys or GPU are required. Clipboard access needs localhost or HTTPS and browser permission. You can also paste an image directly in Capture or QR code. Switch between the night and daytime coast with the sun or moon in the header.

## Try a scenario

Select **Faux colis**, then **Analyser**. AMAN shows the hostname, highlights the combination of a link, urgency and payment, and suggests checking the original order. Switch to **الدارجة** to read the same explanation in Moroccan Darija. **Copier le conseil** copies only the guidance.

- **Analyser** accepts a message, web address, screenshot or QR code image. Correct extracted text before running a check.
- **Transactions** covers online shopping, rentals, job offers and banking. A missing check gives a concrete reason to pause.
- **Radar** explains six scenarios. The two Moroccan government advisories are linked from their cards. The remaining examples are educational.
- **Famille** offers a three-question quiz and reusable advice.
- **SOS** provides a checklist for someone who already paid, shared a code or opened a link. It does not place a call or file a report.

## How it works

1. The React UI accepts up to 4,000 characters or one JPEG, PNG or WebP file up to 6 MiB. The image pipeline scales the longest edge to at most 2,000 pixels. jsQR decodes QR images. Tesseract.js reads screenshots with French and Arabic data in a browser worker. The OCR assets load on demand from the app’s own origin.
2. [The engine](src/engine.ts) normalizes text, looks for French, Arabic and Latin-script Darija phrases, and parses hostnames with the URL API. It flags patterns such as embedded credentials, shortened links and deceptive suffixes on a few known Moroccan domains. It never follows a submitted link.
3. The result is a set of reasons. When several hosts appear in a message, each address warning identifies the affected hosts. A strong signal or a combination such as payment and time pressure produces a high-risk warning. Other signals prompt verification. An unrecognized message carries no assurance of safety.
4. [Guide retrieval](src/match.ts) compares character trigrams with six groups of hand-written examples using binary TF-IDF and cosine similarity. It can suggest a relevant prevention tip. Similarity has no effect on the risk level.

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

The browser suite checks local-only text analysis, actual OCR, QR decoding, editing, the four additional sections and a 320 px layout in each language. Set `CHROMIUM_PATH` to use an installed Chromium binary. Run `npm run build` before browser tests to refresh the preview.

For standalone hosting, publish the contents of `dist/` on a static HTTPS server, keeping the `ocr/` directory and fonts. Serve the trained data as files without adding a second gzip transformation. For the portfolio, `npm run build:demo` creates `dist-demo/` for the fixed path `/demos/aman/`. The [portfolio refresh script](https://github.com/walidchy/Walid-Chyboub/blob/main/tools/aman.cjs) copies the bundle and captures the screenshots. Both builds include third-party notices.

## Prevention references

- [DGSSI Morocco — SMS messages about fake road fines](https://www.dgssi.gov.ma/fr/bulletins/campagne-de-phishing-par-sms-liee-de-fausses-amendes-routieres/)
- [DGSSI Morocco — imitation social assistance portal](https://www.dgssi.gov.ma/fr/bulletins/site-frauduleux-collectant-des-informations-sensibles-liees-laide-sociale-directe/)
- [Cybermalveillance.gouv.fr — general phishing recovery guidance](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing)
