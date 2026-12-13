// Avis sur la plateforme (NPS, suggestions) et indicateurs de Mon travail (sections 43 et 53, migration 0051).
// Même technique que vues-profil : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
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
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Component: () => c => c, Injectable: () => c => c, Input: () => () => {} }
  Function('require','exports',code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
const avis = charger('shared/avis.service.ts', { '@nativescript/core': { Dialogs: {} } })

test('NPS : 9-10 promoteur, 7-8 passif, 0-6 détracteur ; hors de 0 à 10 refusé', () => {
  assert.equal(avis.categorieNps(10), 'promoteur')
  assert.equal(avis.categorieNps(9), 'promoteur')
  assert.equal(avis.categorieNps(8), 'passif')
  assert.equal(avis.categorieNps(7), 'passif')
  assert.equal(avis.categorieNps(6), 'detracteur')
  assert.equal(avis.categorieNps(0), 'detracteur')
  assert.equal(avis.categorieNps(11), null)
  assert.equal(avis.categorieNps(-1), null)
  assert.equal(avis.categorieNps(7.5), null)
})

test('service : NPS et suggestion envoyés aux bonnes tables, sans identité ni statut choisis par le client', async () => {
  const ecrits = []
  const cs = { ecrire: async (m, chemin, corps) => { ecrits.push([m, chemin, corps]) }, rpc: async () => null, lire: async () => [] }
  const s = new avis.AvisService(cs, { t: k => k })
  await s.donnerNps(9, '  Très utile  ')
  await s.suggerer('probleme', '  Le reçu ne s’ouvre pas sur Android 9.  ')
  assert.deepEqual(ecrits[0], ['POST', 'nps_responses', { score: 9, commentaire: 'Très utile' }])
  assert.deepEqual(ecrits[1], ['POST', 'suggestions', { categorie: 'probleme', body: 'Le reçu ne s’ouvre pas sur Android 9.' }])
  await assert.rejects(s.donnerNps(12, ''))
  await assert.rejects(s.suggerer('autre', 'court'))
  assert.equal(ecrits.length, 2)
  assert.equal(avis.suggestionValide('x'.repeat(1001)), false)
})

test('Mon travail : seuls les jalons à échéance dépassée sont proposés au signalement de retard', () => {
  const { MonTravailComponent } = charger('search/espace/mon-travail.component.ts', {
    '@nativescript/core': { Dialogs: {} }, '../../shared/animations': { apparaitre() {}, pulser() {} },
    '../../shared/villes': { VILLES: [] }, '../../shared/avis.service': avis,
  })
  const maintenant = Date.parse('2026-12-05T12:00:00Z')
  const missions = [{ public_id: 'ST-DEM-1', milestones: [
    { id: 'a', title: 'À temps', echeance: '2026-12-01T00:00:00Z', livre_le: '2026-11-30T00:00:00Z' },
    { id: 'b', title: 'Livré en retard', echeance: '2026-12-01T00:00:00Z', livre_le: '2026-12-03T00:00:00Z' },
    { id: 'c', title: 'Non livré, échéance passée', echeance: '2026-12-04T00:00:00Z', livre_le: null },
    { id: 'd', title: 'Non livré, échéance future', echeance: '2026-12-09T00:00:00Z', livre_le: null },
    { id: 'e', title: 'Sans échéance', echeance: null, livre_le: '2026-12-03T00:00:00Z' },
  ] }]
  const l = MonTravailComponent.enRetard(missions, maintenant)
  assert.deepEqual(l.map(j => j.id), ['b', 'c'])
  assert.equal(l[0].mission, 'ST-DEM-1')
  const page = new MonTravailComponent({ base: 'fr', t: k => (k === 'travail.minutes' ? '{n} min' : k) }, {}, { run: f => f() }, {})
  assert.equal(page.pct(null), '—')
  assert.equal(page.pct(67), '67 %')
  assert.equal(page.note(4.5), '4,5 / 5')
  assert.equal(page.minutes(30.4), '30 min')
})
