// Consultation hors ligne des profils déjà vus (section 19) : les 20 dernières fiches, par compte,
// effacées à la déconnexion ; sans réseau, la copie est montrée avec sa date.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')
const V = {}
Function('require', 'exports', ts.transpileModule(lire('shared/profils-vus.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), V)

test('la dernière fiche vue passe en tête, sans doublon, 20 au plus', () => {
  let l = []
  for (let i = 0; i < 25; i++) l = V.memoriser(l, 'a:' + i, { n: i }, '2026-12-12')
  assert.equal(l.length, V.MAX_PROFILS_VUS)
  assert.equal(l[0].cle, 'a:24')
  l = V.memoriser(l, 'a:10', { n: 'neuf' }, '2026-12-13')
  assert.equal(l.length, 20)
  assert.deepEqual(l[0], { cle: 'a:10', date: '2026-12-13', profil: { n: 'neuf' } })
  assert.equal(l.filter((x) => x.cle === 'a:10').length, 1)
})

test('retrouver par clé ; la clé sépare les comptes et le profil personnel', () => {
  const l = V.memoriser([], V.cleProfil('moi-1', 'u-2'), { n: 2 }, 'd')
  assert.deepEqual(V.retrouver(l, V.cleProfil('moi-1', 'u-2')).profil, { n: 2 })
  assert.equal(V.retrouver(l, V.cleProfil('autre', 'u-2')), null)
  assert.equal(V.cleProfil('moi-1'), 'moi-1:moi')
  assert.equal(V.retrouver(null, 'x'), null)
})

test('service : copie gardée après lecture, montrée seulement sur erreur réseau ; effacée à la déconnexion', () => {
  const s = lire('shared/profil-pro.service.ts')
  assert.match(s, /memoriser\(/)
  assert.match(s, /cle === 'compte\.erreur\.reseau'/)
  assert.match(s, /horsLigne: /)
  assert.match(lire('shared/compte.service.ts'), /ApplicationSettings\.remove\(CLE_PROFILS_VUS\)/)
  assert.match(lire('search/espace/profil-pro.component.html'), /\*ngIf="p\.horsLigne"/)
  assert.ok(lire('shared/langue.service.ts').includes("'profilPro.horsLigne'"))
})
