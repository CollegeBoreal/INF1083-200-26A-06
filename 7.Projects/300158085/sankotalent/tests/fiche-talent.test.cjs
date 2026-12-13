// Fiche complète d'un talent (route profil-pro/:id, fonction pro_profile, vues du profil 0046) :
// l'entreprise et le personnel l'ouvrent depuis les candidatures et les talents suggérés.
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
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Injectable: () => c => c, Component: () => c => c }
  Function('require', 'exports', code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
const UUID = '3f2b6c1e-9a4d-4e8b-b1c2-7d5e6f708192'

test('fiche talent : lien vers profil-pro/<uuid du profil>, jamais vers un numéro ST-… ou une valeur vide', () => {
  const { lienFicheTalent } = charger('shared/acces.ts')
  assert.deepEqual(lienFicheTalent(UUID), ['../profil-pro', UUID])
  assert.deepEqual(lienFicheTalent(UUID.toUpperCase()), ['../profil-pro', UUID])
  assert.equal(lienFicheTalent('ST-TAL-0042'), null)
  assert.equal(lienFicheTalent(''), null)
  assert.equal(lienFicheTalent(undefined), null)
  assert.equal(lienFicheTalent({ id: UUID }), null)
})

test('fiche talent : route ouverte à l’entreprise et au personnel, liens présents sur candidatures et suggestions', () => {
  const { ACCES, peutVoir } = charger('shared/acces.ts')
  for (const p of ['entreprise', 'equipe', 'admin']) assert.ok(ACCES['profil-voir'].includes(p), p)
  assert.equal(peutVoir({ roles: ['entreprise'], typeCompte: 'entreprise' }, 'profil-voir'), true)
  assert.equal(peutVoir({ roles: ['evaluateur'], typeCompte: 'talent' }, 'profil-voir'), true)
  const routes = fs.readFileSync(path.join(__dirname, '../src/app/search/search-routing.module.ts'), 'utf8')
  assert.match(routes, /path: 'profil-pro\/:id'.*acces: 'profil-voir'/)
  const html = fs.readFileSync(path.join(__dirname, '../src/app/search/espace/offres-entreprise.component.html'), 'utf8')
  assert.ok((html.match(/\[nsRouterLink\]="fiche\(c\)"/g) || []).length >= 2, 'candidatures')
  assert.ok((html.match(/\[nsRouterLink\]="fiche\(s\)"/g) || []).length >= 2, 'suggestions')
  const { OffresEntrepriseComponent } = charger('search/espace/offres-entreprise.component.ts', {
    '../../shared/acces': charger('shared/acces.ts'),
  })
  const page = Object.create(OffresEntrepriseComponent.prototype)
  page.liens = new Map()
  const a = page.fiche({ candidat: UUID, candidat_numero: 'ST-TAL-0042' })
  assert.deepEqual(a, ['../profil-pro', UUID])
  assert.equal(page.fiche({ candidat: UUID }), a, 'même tableau à chaque détection')
  assert.equal(page.fiche({ candidat_numero: 'ST-TAL-0042' }), null)
})
