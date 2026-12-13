// Présentation au premier lancement (section 23) : trois pages, montrées une seule fois, que l'on peut passer.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')
const P = {}
Function('require', 'exports', ts.transpileModule(lire('shared/presentation.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), P)

test('trois pages, puis fin', () => {
  assert.equal(P.PAGES_PRESENTATION.length, 3)
  assert.equal(P.pageSuivante(0), 1)
  assert.equal(P.pageSuivante(1), 2)
  assert.equal(P.pageSuivante(2), null)
})

test('textes présents en français et en anglais ; paiement annoncé comme simulation', () => {
  const l = lire('shared/langue.service.ts')
  for (const p of P.PAGES_PRESENTATION) for (const k of ['titre', 'texte']) assert.ok(l.includes(`'presentation.${p}.${k}'`), p + k)
  for (const k of ['passer', 'suivant', 'commencer']) assert.ok(l.includes(`'presentation.${k}'`), k)
  assert.match(l.match(/'presentation\.paiement\.texte'[\s\S]*?\}/)[0], /simulation/i)
})

test('montrée une seule fois, après l’ouverture et hors maintenance', () => {
  const c = lire('app.component.ts')
  assert.match(c, /ApplicationSettings\.getBoolean\(CLE_PRESENTATION/)
  assert.match(c, /ApplicationSettings\.setBoolean\(CLE_PRESENTATION, true\)/)
  assert.match(lire('app.component.html'), /\*ngIf="presentation && !ouverture && !maintenance\.active"/)
})
