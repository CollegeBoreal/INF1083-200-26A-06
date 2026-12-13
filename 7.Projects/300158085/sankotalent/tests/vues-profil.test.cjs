// Qui a consulté mon profil (section 44.1, migration 0046) : écran search/espace/vues-profil.
// Même technique que historique-dossier : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
function charger(fichier, deps = {}) {
  const source = fs.readFileSync(path.join(__dirname, '../src/app', fichier), 'utf8')
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true,
  }}).outputText
  const exports = {}
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Component: () => c => c, Input: () => () => {} }
  Function('require','exports',code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
const zone = { run: fn => fn() }
const TEXTES = {
  'vues.equipe': 'Équipe SANKOVEYA', 'vues.entreprise': 'Entreprise vérifiée', 'vues.fois': '{n} personnes',
  'vues.resume': '{t30} vue(s) sur 30 jours · {t90} sur 90 jours · {e30} entreprise(s) sur 30 jours',
  'vues.note': 'Vues effacées après {j} jours.', 'compte.erreur.reseau': 'Erreur réseau',
}
const langue = (base = 'fr') => ({ base, t: k => TEXTES[k] || k })
const REPONSE = {
  conservation_jours: 90, total_30: 3, total_90: 4, entreprises_30: 1,
  vues: [
    { type: 'entreprise', entreprise: 'Entreprise Démo SARL', jour: '2026-12-05', nombre: 1 },
    { type: 'equipe', entreprise: null, jour: '2026-12-05', nombre: 2 },
    { type: 'entreprise', entreprise: 'Entreprise Démo SARL', jour: '2026-10-21', nombre: 1 },
  ],
}
// Module de formats réel (dates et montants sans Intl, comme sur le téléphone)
const FORMATS = {}
Function('require', 'exports', ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/app/shared/formats.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), FORMATS)
async function ecran(rpc, base) {
  const { VuesProfilComponent } = charger('search/espace/vues-profil.component.ts', {
    '../../shared/animations': { apparaitre() {} },
    '../../shared/formats': FORMATS,
  })
  const appels = []
  const cs = { rpc: async (f, p) => { appels.push(f); return rpc(f, p) } }
  const page = new VuesProfilComponent(langue(base), cs, zone)
  await page.ngOnInit()
  return { page, appels }
}

test('vues du profil : appelle my_profile_views, garde l’ordre du serveur et les totaux 30/90 jours', async () => {
  const { page, appels } = await ecran(async () => REPONSE)
  assert.deepEqual(appels, ['my_profile_views'])
  assert.equal(page.chargement, false)
  assert.equal(page.erreur, '')
  assert.deepEqual(page.liste.map(v => v.jour), ['2026-12-05', '2026-12-05', '2026-10-21'])
  assert.equal(page.resume(), '3 vue(s) sur 30 jours · 4 sur 90 jours · 1 entreprise(s) sur 30 jours')
  assert.equal(page.note(), 'Vues effacées après 90 jours.')
})

test('vues du profil : entreprise ou « Équipe SANKOVEYA », date sans décalage, jamais une personne', async () => {
  const { page } = await ecran(async () => REPONSE)
  const [entreprise, equipe] = page.liste
  assert.equal(page.qui(entreprise), 'Entreprise Démo SARL')
  assert.equal(page.qui(equipe), 'Équipe SANKOVEYA')
  assert.equal(page.qui({ type: 'entreprise', entreprise: null, jour: '2026-12-05', nombre: 1 }), 'Entreprise vérifiée')
  assert.match(page.quand(entreprise), /5/)
  assert.ok(!/4/.test(page.quand(entreprise).replace('2026', '')), 'le 5 décembre ne doit pas devenir le 4')
  assert.match(page.detail(equipe), /2 personnes$/)
  assert.ok(!/personnes/.test(page.detail(entreprise)))
  for (const v of page.liste) assert.ok(!('visiteur_id' in v))
})

test('vues du profil : sans réseau, message d’erreur ; réponse vide ou inattendue = liste vide et totaux à zéro', async () => {
  const { page } = await ecran(async () => { throw new Error('hors ligne') })
  assert.equal(page.erreur, 'Erreur réseau')
  assert.deepEqual(page.liste, [])
  assert.equal(page.chargement, false)
  const { page: vide } = await ecran(async () => null)
  assert.deepEqual(vide.liste, [])
  assert.equal(vide.total30, 0)
  assert.equal(vide.conservation, 90)
  assert.equal(vide.erreur, '')
})
