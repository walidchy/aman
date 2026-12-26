// Retrieve a reading suggestion. Similarity is never used as a risk score.
// Each group follows a Radar guide, with hand-written multilingual phrases.
const topics = [
  [
    'traffic violation parking ticket penalty road fine',
    'amende routière infraction au code de la route contravention pénalité',
    'مخالفة السير غرامة السرعة مخالفات الطريق',
    'moukhalafa gharama radar triq',
  ],
  [
    'bank suspicious account card payment verification code login',
    'banque conseiller bancaire code de validation carte bancaire code sms otp compte suspendu',
    'مستشار بنكي البنك حسابك البنكي الكود السري رمز التحقق',
    'lbank lbanque compte dyalk code secret',
  ],
  [
    'parcel delivery shipping package tracking courier',
    'livraison colis bloqué colis en attente frais de livraison adresse postale transporteur',
    'الطرد التوصيل مصاريف الشحن الكولي ديالك',
    'colis dyalk livraison colis dialek khles transport',
  ],
  [
    'social benefits public service identity documents',
    'aide sociale directe allocation soutien familial',
    'الدعم الاجتماعي المباشر دعم الأسر الإعانة',
    'da3m ijtima3i da3m l2ossar',
  ],
  [
    'rent apartment viewing property landlord deposit lease',
    'appartement à louer propriétaire caution visite logement loyer location immobilière',
    'الكراء الشقة تسبيق الكرا زيارة الشقة السكن',
    'kra dar tsbi9 lkra appartement lkray',
  ],
  [
    'job recruiter recruitment salary employment interview application fee',
    'emploi offre recrutement entretien embauche salaire candidature contrat de travail',
    'التوظيف مقابلة عمل عرض عمل خدمة مصاريف التسجيل',
    'khedma khdma salaire recrutement entretien',
  ],
]
function grams(value: string) {
  const keys = new Set<string>()
  for (const token of value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .match(/[\p{L}\d]+/gu) ?? []) {
    if (token.length < 3) continue
    const word = ' ' + token + ' '
    for (let i = 0; i <= word.length - 3; i++) keys.add(word.slice(i, i + 3))
  }
  return keys
}
const docs = topics.map((group) => grams(group.join(' ')))
const counts = new Map<string, number>()
for (const doc of docs) for (const term of doc) counts.set(term, (counts.get(term) ?? 0) + 1)
// Binary term frequency and smoothed inverse document frequency.
function weight(term: string) {
  return 1 + Math.log((docs.length + 1) / ((counts.get(term) ?? 0) + 1))
}
function norm(doc: Set<string>) {
  let squared = 0
  for (const term of doc) squared += weight(term) ** 2
  return Math.sqrt(squared)
}
const lengths = docs.map(norm)
export function relatedGuide(message: string): number | undefined {
  const query = grams(message)
  const size = norm(query)
  if (!size) return
  let best: number | undefined
  let score = 0.1
  for (const [i, doc] of docs.entries()) {
    let dot = 0,
      overlap = 0
    for (const term of doc)
      if (query.has(term)) {
        dot += weight(term) ** 2
        overlap++
      }
    const similarity = dot / (size * lengths[i])
    if (overlap >= 5 && similarity > score) {
      best = i
      score = similarity
    }
  }
  return best
}
