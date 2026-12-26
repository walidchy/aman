import { readFileSync, existsSync, writeFileSync } from 'node:fs'
const bundled = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'jsqr',
  'tesseract.js',
  'tesseract.js-core',
  '@fontsource-variable/atkinson-hyperlegible-next',
  '@fontsource-variable/atkinson-hyperlegible-mono',
  '@fontsource-variable/readex-pro',
]
const notices = bundled.map((name) => {
  const dir = 'node_modules/' + name + '/'
  const license = ['LICENSE', 'LICENSE.md', 'LICENSE.txt'].find((n) => existsSync(dir + n))
  if (!license) throw Error('License missing for ' + name)
  const info = JSON.parse(readFileSync(dir + 'package.json', 'utf8'))
  return name + ' ' + info.version + '\n' + readFileSync(dir + license, 'utf8')
})
notices.push(
  'English, French and Arabic traineddata from @tesseract.js-data/eng, @tesseract.js-data/fra and @tesseract.js-data/ara (1.0.0), https://github.com/naptha/tessdata. Tesseract language data is distributed under the Apache License 2.0 reproduced above.',
)
writeFileSync((process.argv[2] ?? 'dist') + '/THIRD_PARTY.txt', notices.join('\n\n').replace(/[ \t]+$/gm,''))
