import { LIMIT } from './engine.ts'
export async function readImage(file: File, qr: boolean, onProgress: (value: number) => void) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 6 * 1024 * 1024)
    throw new Error('type')
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.round(scale * bitmap.width)
  canvas.height = Math.round(scale * bitmap.height)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  try {
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } finally {
    bitmap.close()
  }
  let text = ''
  if (qr) {
    const { default: decode } = await import('jsqr')
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
    text = decode(pixels.data, pixels.width, pixels.height)?.data ?? ''
  } else {
    const { createWorker, OEM } = await import('tesseract.js')
    const path = new URL(import.meta.env.BASE_URL + 'ocr/', document.baseURI).href
    // Loading a worker can otherwise wait forever if a language file is missing.
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false
    const recognize = async () => {
      const worker = await createWorker(['eng', 'fra', 'ara'], OEM.LSTM_ONLY, {
        workerPath: path + 'worker.min.js',
        workerBlobURL: false,
        corePath: path + 'core.js',
        langPath: path.slice(0, -1),
        cacheMethod: 'none',
        logger: ({ status, progress }) => {
          if (!stopped && status === 'recognizing text') onProgress(progress)
        },
        errorHandler: () => {},
      })
      try {
        if (stopped) throw new Error('ocr')
        return (await worker.recognize(canvas)).data.text
      } finally {
        await worker.terminate()
      }
    }
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('ocr')), 60000)
    })
    try {
      text = await Promise.race([recognize(), timeout])
    } finally {
      stopped = true
      clearTimeout(timer)
    }
  }
  if (!text.trim()) throw new Error(qr ? 'qr' : 'ocr')
  if (text.length > LIMIT) throw new Error('size')
  return text.trim()
}
