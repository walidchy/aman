import { defineConfig } from 'vite'
import { mkdirSync, copyFileSync } from 'node:fs'
// Serve the recognizer and language packs from the same origin as AMAN.
// These files are only requested after someone chooses a screenshot.
mkdirSync('public/ocr', { recursive: true })
for (const lang of ['eng', 'fra', 'ara']) {
  const file = lang + '.traineddata.gz'
  copyFileSync('node_modules/@tesseract.js-data/' + lang + '/4.0.0_best_int/' + file, 'public/ocr/' + file)
}
copyFileSync('node_modules/tesseract.js/dist/worker.min.js', 'public/ocr/worker.min.js')
copyFileSync('node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js', 'public/ocr/core.js')
export default defineConfig(({ mode }) => ({
  base: mode === 'demo' ? '/demos/aman/' : './',
  build: { assetsInlineLimit: 0 },
}))
