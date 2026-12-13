// Administration des badges dans l'app (décision de Kevin « Site et app », 13 déc. ; contrat serveur 0066) :
// retirer ou rétablir un badge par son numéro public, raison obligatoire, historique ; administrateurs seulement.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const A = {}
Function('require', 'exports', ts.transpileModule(lire('shared/admin-badges.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), A)

test('numéro public : majuscules, sans espaces ; format ST-BDG-…', () => {
  assert.equal(A.normaliserNumero('  st-bdg-2026-000001-7 '), 'ST-BDG-2026-000001-7')
  assert.equal(A.numeroValide('ST-BDG-2026-000001-7'), true)
  assert.equal(A.numeroValide('ST-TAL-2026-000001-1'), false)
})

test('raison obligatoire (5 à 1000 caractères), pour retirer comme pour rétablir', () => {
  assert.equal(A.validerNote(''), 'adminBadges.erreur.note')
  assert.equal(A.validerNote('abcd'), 'adminBadges.erreur.note')
  assert.equal(A.validerNote('x'.repeat(1001)), 'adminBadges.erreur.note')
  assert.equal(A.validerNote('Fraude constatée'), '')
})

test('historique : révocations du plus récent au plus ancien, active ou rétablie', () => {
  const h = A.lireHistorique([
    { motif: 'autre', note: 'Ancienne', revoque_le: '2026-01-01T00:00:00Z', reintegre_le: '2026-02-01T00:00:00Z', reintegration_note: 'Erreur corrigée' },
    { motif: 'fraude_examen', note: 'Copie', revoque_le: '2026-12-10T00:00:00Z', reintegre_le: null },
  ])
  assert.deepEqual(h.map((x) => x.active), [true, false])
  assert.equal(h[1].noteRetablissement, 'Erreur corrigée')
})

test('écran : administrateurs seulement, fonctions du contrat 0066', () => {
  assert.match(lire('shared/acces.ts'), /'admin-badges': \['admin'\]/)
  assert.match(lire('search/search-routing.module.ts'), /path: 'admin-badges'/)
  assert.match(lire('search/search.component.ts'), /route: 'admin-badges'/)
  const c = lire('search/espace/admin-badges.component.ts')
  for (const f of ['revoke_badge', 'reinstate_badge', 'badge_revocations', 'badge_awards']) assert.match(c, new RegExp(f))
  assert.match(c, /changeDetection: ChangeDetectionStrategy\.Eager/)
})
