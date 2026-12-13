import { isIOS } from '@nativescript/core'

// Graphiques des tableaux de bord (section 41.2), dessinés en SVG sans bibliothèque (section 41.3).
// Ils s'affichent dans une petite WebView locale : rien n'est téléchargé. Les couleurs suivent le thème
// clair ou sombre du téléphone, et chaque valeur est aussi écrite en texte (jamais la couleur seule).

const STYLE = `<style>
  html,body{margin:0;padding:0;background:transparent;font-family:-apple-system,system-ui,Roboto,sans-serif}
  :root{--texte:#000000;--doux:#6C6C70;--trait:rgba(60,60,67,.18);--accent:#007FFF;--vise:#C93400}
  @media (prefers-color-scheme: dark){:root{--texte:#FFFFFF;--doux:#98989F;--trait:rgba(235,235,245,.18);--accent:#3399FF;--vise:#FF9F0A}}
  svg{display:block;width:100%;height:auto}
  @media (prefers-reduced-motion: no-preference){.anime{animation:entre .35s ease-out}}
  @keyframes entre{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
</style>`

const page = (svg: string) =>
  `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">${STYLE}</head><body>${svg}</body></html>`

const echapper = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Anneau de progression : pourcentage de complétion du dossier
export function anneau(pourcentage: number, legende: string): string {
  const p = Math.max(0, Math.min(100, Math.round(pourcentage)))
  const r = 52
  const c = 2 * Math.PI * r
  return page(`<svg viewBox="0 0 140 140" class="anime" role="img" aria-label="${p} %">
    <circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--trait)" stroke-width="12"/>
    <circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round"
      stroke-dasharray="${((c * p) / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 70 70)"/>
    <text x="70" y="72" text-anchor="middle" font-size="28" font-weight="700" fill="var(--texte)">${p} %</text>
    <text x="70" y="94" text-anchor="middle" font-size="11" fill="var(--doux)">${echapper(legende)}</text>
  </svg>`)
}

// Radar des compétences : une branche par spécialité, niveau validé (plein) et niveau visé (pointillé), sur 4
export function radar(branches: { nom: string; valide: number; vise: number }[], legendeValide: string, legendeVise: string): string {
  const n = branches.length
  const cx = 160
  const cy = 150
  const R = 92
  const point = (i: number, v: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n
    return [cx + Math.cos(a) * (R * v) / 4, cy + Math.sin(a) * (R * v) / 4]
  }
  const poly = (cle: 'valide' | 'vise') => branches.map((b, i) => point(i, b[cle]).map((x) => x.toFixed(1)).join(',')).join(' ')
  let grille = ''
  for (let niv = 1; niv <= 4; niv++) {
    grille += `<polygon points="${branches.map((_, i) => point(i, niv).map((x) => x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--trait)"/>`
  }
  const axes = branches
    .map((b, i) => {
      const [x, y] = point(i, 4)
      const [tx, ty] = point(i, 5.05)
      const ancre = Math.abs(tx - cx) < 8 ? 'middle' : tx > cx ? 'start' : 'end'
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--trait)"/>
        <text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="${ancre}" font-size="12.5" fill="var(--texte)">${echapper(b.nom)}${b.valide ? ' · ' + b.valide + '/4' : ''}</text>`
    })
    .join('')
  return page(`<svg viewBox="-78 -8 476 336" class="anime" role="img">
    ${grille}${axes}
    <polygon points="${poly('vise')}" fill="none" stroke="var(--vise)" stroke-width="2" stroke-dasharray="5 4"/>
    <polygon points="${poly('valide')}" fill="var(--accent)" fill-opacity=".28" stroke="var(--accent)" stroke-width="2.5"/>
    <rect x="62" y="306" width="12" height="12" rx="3" fill="var(--accent)"/><text x="80" y="316" font-size="12.5" fill="var(--doux)">${echapper(legendeValide)}</text>
    <line x1="182" y1="312" x2="198" y2="312" stroke="var(--vise)" stroke-width="2" stroke-dasharray="5 4"/><text x="204" y="316" font-size="12.5" fill="var(--doux)">${echapper(legendeVise)}</text>
  </svg>`)
}

// Courbe des examens : pourcentage obtenu à chaque tentative, et le seuil de réussite en pointillé
export function courbe(points: { date: string; pourcentage: number; reussi: boolean }[], seuil: number, legendeSeuil: string): string {
  const W = 320
  const H = 170
  const g = 34
  const d = 20
  const haut = 14
  const bas = 140
  const x = (i: number) => (points.length < 2 ? (g + W - d) / 2 : g + ((W - g - d) * i) / (points.length - 1))
  const y = (p: number) => bas - ((bas - haut) * Math.max(0, Math.min(100, p))) / 100
  const ligne = points.map((p, i) => `${x(i).toFixed(1)},${y(p.pourcentage).toFixed(1)}`).join(' ')
  const reperes = [0, 50, 100].map((v) => `<line x1="${g}" y1="${y(v)}" x2="${W - d}" y2="${y(v)}" stroke="var(--trait)"/><text x="${g - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="var(--doux)">${v}</text>`).join('')
  const pts = points
    .map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.pourcentage).toFixed(1)}" r="4.5" fill="${p.reussi ? 'var(--accent)' : 'var(--vise)'}"/>
      <text x="${x(i).toFixed(1)}" y="${(y(p.pourcentage) - 9).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="var(--texte)">${Math.round(p.pourcentage)}</text>
      <text x="${x(i).toFixed(1)}" y="${bas + 16}" text-anchor="middle" font-size="9.5" fill="var(--doux)">${echapper(p.date.slice(5, 10).split('-').reverse().join('/'))}</text>`)
    .join('')
  return page(`<svg viewBox="0 0 ${W} ${H}" class="anime" role="img">
    ${reperes}
    <line x1="${g}" y1="${y(seuil)}" x2="${W - d}" y2="${y(seuil)}" stroke="var(--vise)" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text x="${g + 4}" y="${y(seuil) + 13}" text-anchor="start" font-size="10" fill="var(--vise)">${echapper(legendeSeuil)} ${seuil} %</text>
    <polyline points="${ligne}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
    ${pts}
  </svg>`)
}

// À appeler sur (loaded) de la WebView : fond transparent, pas de défilement ni de zoom
export function preparerWebView(args: any): void {
  const w = args.object
  if (isIOS && w.ios) {
    w.ios.opaque = false
    w.ios.backgroundColor = UIColor.clearColor
    w.ios.scrollView.scrollEnabled = false
    w.ios.scrollView.bounces = false
  } else if (w.android) {
    w.android.setBackgroundColor(0)
    w.android.setVerticalScrollBarEnabled(false)
  }
}
