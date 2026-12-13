// Dates, heures et montants selon la langue de l'app, sans Intl.
// Le moteur JavaScript de l'app sur iOS (V8 de NativeScript 9.1) n'a pas Intl : toLocaleDateString,
// toLocaleString et toLocaleTimeString y ignorent langue et options (« Wed Dec 02 2026 », « 1234.5 »).
export type Langue = 'fr' | 'en'
export type FormeDate = 'long' | 'court' | 'jourMois' | 'mois' | 'moisAn' | 'moisLongAn'

const MOIS_LONGS = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
const MOIS_COURTS = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

// Kinshasa : UTC+1 toute l'année (pas d'heure d'été), en minutes
export const DECALAGE_KINSHASA = 60

const deux = (n: number) => String(n).padStart(2, '0')

// Parties de la date, à l'heure du téléphone ou décalées de « decalage » minutes par rapport à UTC
function parties(d: Date, decalage?: number) {
  if (decalage === undefined) return { a: d.getFullYear(), m: d.getMonth(), j: d.getDate(), h: d.getHours(), mi: d.getMinutes() }
  const x = new Date(d.getTime() + decalage * 60000)
  return { a: x.getUTCFullYear(), m: x.getUTCMonth(), j: x.getUTCDate(), h: x.getUTCHours(), mi: x.getUTCMinutes() }
}

export function formatDate(d: Date, langue: Langue, forme: FormeDate = 'court', decalage?: number): string {
  if (isNaN(d.getTime())) return ''
  const { a, m, j } = parties(d, decalage)
  const fr = langue === 'fr'
  const jour = fr && j === 1 ? '1er' : String(j)
  const long = MOIS_LONGS[langue][m]
  const court = MOIS_COURTS[langue][m]
  switch (forme) {
    case 'long':
      return fr ? `${jour} ${long} ${a}` : `${long} ${j}, ${a}`
    case 'jourMois':
      return fr ? `${jour} ${court}` : `${court} ${j}`
    case 'mois':
      return court
    case 'moisAn':
      return `${court} ${a}`
    case 'moisLongAn':
      return `${long} ${a}`
    default:
      return fr ? `${jour} ${court} ${a}` : `${court} ${j}, ${a}`
  }
}

export function formatHeure(d: Date, langue: Langue, decalage?: number): string {
  if (isNaN(d.getTime())) return ''
  const { h, mi } = parties(d, decalage)
  if (langue === 'fr') return `${h} h ${deux(mi)}`
  return `${h % 12 || 12}:${deux(mi)} ${h < 12 ? 'AM' : 'PM'}`
}

// « 2 déc. 2026, 15 h 05 » ; forme longue : « 2 décembre 2026 à 15 h 05 »
export function formatDateHeure(d: Date, langue: Langue, forme: 'court' | 'long' = 'court'): string {
  if (isNaN(d.getTime())) return ''
  const date = formatDate(d, langue, forme)
  const heure = formatHeure(d, langue)
  if (forme === 'long') return `${date} ${langue === 'fr' ? 'à' : 'at'} ${heure}`
  return `${date}, ${heure}`
}

// Montant : espace fine insécable des milliers et virgule en français ; virgule des milliers et point en anglais
export function formatNombre(n: number, langue: Langue, minDecimales = 0, maxDecimales = minDecimales): string {
  if (!isFinite(n)) return ''
  let texte = Math.abs(n).toFixed(maxDecimales)
  if (maxDecimales > minDecimales) {
    // retire les zéros de fin au-delà du minimum
    const [e, f = ''] = texte.split('.')
    let dec = f
    while (dec.length > minDecimales && dec.endsWith('0')) dec = dec.slice(0, -1)
    texte = dec ? `${e}.${dec}` : e
  }
  const [entier, decimales] = texte.split('.')
  const groupes = entier.replace(/\B(?=(\d{3})+(?!\d))/g, langue === 'fr' ? ' ' : ',')
  const signe = n < 0 && Number(texte) !== 0 ? '-' : ''
  return signe + groupes + (decimales ? (langue === 'fr' ? ',' : '.') + decimales : '')
}

// Montant avec le code de sa monnaie : 2 décimales en USD ; en CDF, les décimales seulement si elles existent
export function montantDevise(n: number, devise: string | null | undefined, langue: Langue): string {
  const d = devise === 'CDF' ? 'CDF' : 'USD'
  return `${formatNombre(n, langue, d === 'CDF' ? 0 : 2, 2)} ${d}`
}
