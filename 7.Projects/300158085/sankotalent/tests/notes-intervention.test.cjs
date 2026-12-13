// Notes d'intervention hors ligne (section 19) : notes privées par demande de service, gardées sur le téléphone
// à chaque frappe ; la liste des demandes reste lisible sans réseau (dernière copie, effacée à la déconnexion).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')
const N = {}
Function('require', 'exports', ts.transpileModule(lire('shared/notes-intervention.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), N)

test('clé par compte et par demande ; note bornée', () => {
  assert.equal(N.cleNote('moi-1', 'd-9'), 'note-intervention:moi-1:d-9')
  assert.notEqual(N.cleNote('autre', 'd-9'), N.cleNote('moi-1', 'd-9'))
  assert.equal(N.borner('x'.repeat(N.NOTE_MAX + 50)).length, N.NOTE_MAX)
  assert.equal(N.borner(null), '')
})

test('service : copie des demandes sur erreur réseau seulement ; effacée à la déconnexion', () => {
  const s = lire('shared/services-particulier.service.ts')
  assert.match(s, /CLE_DEMANDES_VUES/)
  assert.match(s, /cle === 'compte\.erreur\.reseau'/)
  assert.match(s, /this\.copieDu = /)
  assert.match(lire('shared/compte.service.ts'), /ApplicationSettings\.remove\(CLE_DEMANDES_VUES\)/)
})

test('écran : notes privées gardées à chaque frappe, bandeau de copie hors ligne', () => {
  const c = lire('search/espace/services-particulier/demande-service.component.ts')
  assert.match(c, /garderBrouillon\(this\.cleNote, borner\(/)
  assert.match(c, /lireBrouillon<string>\(this\.cleNote\)/)
  const h = lire('search/espace/services-particulier/demande-service.component.html')
  assert.match(h, /<TextView[^>]*\(textChange\)="changerNote\(/)
  assert.match(h, /\*ngIf="sp\.copieDu"/)
  const l = lire('shared/langue.service.ts')
  for (const k of ['srv.notes', 'srv.notes.aide', 'srv.copieHorsLigne']) assert.ok(l.includes(`'${k}'`), k)
})
