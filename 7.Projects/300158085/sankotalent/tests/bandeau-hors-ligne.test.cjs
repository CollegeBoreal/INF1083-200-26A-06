// Détection de connectivité partagée (section 19) : un seul bandeau « Hors ligne » pour toute l'app,
// branché sur HorsLigneService.enLigne (déjà utilisé par la file de synchronisation).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const lire = (f) => fs.readFileSync(path.join(__dirname, '../src/app', f), 'utf8')

test('bandeau dans la coquille de l’app, sur l’état partagé', () => {
  assert.match(lire('app.component.ts'), /public hl: HorsLigneService/)
  const html = lire('app.component.html')
  assert.match(html, /\*ngIf="!hl\.enLigne && !ouverture && !presentation"[^>]*l\.t\('hl\.bandeau'\)/)
  assert.ok(lire('shared/langue.service.ts').includes("'hl.bandeau'"))
})
