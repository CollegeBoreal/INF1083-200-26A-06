// Rapport du mois (décision de Kevin du 13 déc. ; contrat serveur 0073) : 4 chiffres, entreprise et administration,
// mois de Kinshasa, dépenses par monnaie sans conversion.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const charger = (f, deps) => {
  const m = {}
  Function('require', 'exports', ts.transpileModule(lire(f), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)((n) => deps[n] || {}, m)
  return m
}
const F = charger('shared/formats.ts', {})
const R = charger('shared/rapport-mois.ts', { './formats': F })

test('mois de Kinshasa : 31 déc. 23 h 30 UTC = déjà janvier ; mois précédent et suivant, passage d’année', () => {
  assert.equal(R.moisCourant(new Date('2026-12-31T23:30:00Z')), '2027-01')
  assert.equal(R.moisCourant(new Date('2026-12-13T10:00:00Z')), '2026-12')
  assert.equal(R.decalerMois('2026-01', -1), '2025-12')
  assert.equal(R.decalerMois('2026-12', 1), '2027-01')
  assert.equal(F.formatDate(R.milieuDuMois('2026-12'), 'fr', 'moisLongAn').toLowerCase().includes('décembre'), true)
})

test('lecture du rapport : 4 chiffres, dépenses USD et CDF séparées, entreprise ou plateforme', () => {
  const r = R.lireRapport({ mois: '2026-12', missions_publiees: 3, candidatures_recues: 12, missions_terminees: 1, depenses: { USD: 1500.5, CDF: 250000 }, entreprise: { numero: 'ST-ENT-1', nom: 'Démo SARL' } })
  assert.deepEqual(r, { mois: '2026-12', missionsPubliees: 3, candidatures: 12, missionsTerminees: 1, depensesUsd: 1500.5, depensesCdf: 250000, entreprise: 'Démo SARL' })
  const p = R.lireRapport({ mois: '2026-12' })
  assert.equal(p.entreprise, '')
  assert.equal(p.depensesCdf, 0)
})

test('accès et appels : entreprise → company_monthly_report, administration → admin_monthly_report ; mention SIMULATION', () => {
  assert.match(lire('shared/acces.ts'), /'rapport-mois': \['entreprise', 'admin'\]/)
  const s = lire('shared/rapport-mois.service.ts')
  assert.match(s, /admin_monthly_report', \{ p_mois \}/)
  assert.match(s, /company_monthly_report', \{ p_mois, p_company: null \}/)
  assert.match(lire('search/search-routing.module.ts'), /path: 'rapport-mois'.*acces: 'rapport-mois'/)
  assert.match(lire('search/search.component.ts'), /route: 'rapport-mois'/)
  assert.match(lire('shared/langue.service.ts'), /'rapportMois\.note': \{\n\s+fr: ".*SIMULATION\."/)
})
