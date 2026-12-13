// Dates, heures et montants en français ou en anglais selon la langue de l'app.
// Le moteur JavaScript de l'app sur iOS n'a pas Intl : toLocaleDateString y rend « Wed Dec 02 2026 »
// quelles que soient la langue et les options. Node a Intl, d'où ce test qui interdit toLocale… dans l'app.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const F = {}
// Module chargé sans Intl, comme sur le téléphone
Function('require', 'exports', 'Intl', ts.transpileModule(lire('shared/formats.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), F, undefined)

const d = new Date(2026, 11, 2, 15, 5) // 2 décembre 2026, 15 h 05, heure du téléphone

test('dates : toutes les formes, en français et en anglais', () => {
  assert.equal(F.formatDate(d, 'fr', 'long'), '2 décembre 2026')
  assert.equal(F.formatDate(d, 'en', 'long'), 'December 2, 2026')
  assert.equal(F.formatDate(d, 'fr', 'court'), '2 déc. 2026')
  assert.equal(F.formatDate(d, 'en', 'court'), 'Dec 2, 2026')
  assert.equal(F.formatDate(d, 'fr', 'jourMois'), '2 déc.')
  assert.equal(F.formatDate(d, 'en', 'jourMois'), 'Dec 2')
  assert.equal(F.formatDate(d, 'fr', 'mois'), 'déc.')
  assert.equal(F.formatDate(d, 'en', 'mois'), 'Dec')
  assert.equal(F.formatDate(d, 'fr', 'moisAn'), 'déc. 2026')
  assert.equal(F.formatDate(d, 'fr', 'moisLongAn'), 'décembre 2026')
  assert.equal(F.formatDate(d, 'en', 'moisLongAn'), 'December 2026')
  assert.equal(F.formatDate(new Date(2026, 0, 1), 'fr', 'long'), '1er janvier 2026')
})

test('heures : 15 h 05 en français, 3:05 PM en anglais ; Kinshasa = UTC+1', () => {
  assert.equal(F.formatHeure(d, 'fr'), '15 h 05')
  assert.equal(F.formatHeure(d, 'en'), '3:05 PM')
  assert.equal(F.formatHeure(new Date(2026, 11, 2, 0, 7), 'en'), '12:07 AM')
  const utc = new Date(Date.UTC(2026, 11, 2, 23, 30))
  assert.equal(F.formatHeure(utc, 'fr', F.DECALAGE_KINSHASA), '0 h 30')
  assert.equal(F.formatDateHeure(d, 'fr'), '2 déc. 2026, 15 h 05')
  assert.equal(F.formatDateHeure(d, 'en'), 'Dec 2, 2026, 3:05 PM')
  assert.equal(F.formatDateHeure(d, 'fr', 'long'), '2 décembre 2026 à 15 h 05')
  assert.equal(F.formatDateHeure(d, 'en', 'long'), 'December 2, 2026 at 3:05 PM')
})

test('montants : espace des milliers et virgule en français', () => {
  assert.equal(F.formatNombre(1234.5, 'fr', 2), '1 234,50')
  assert.equal(F.formatNombre(1234.5, 'en', 2), '1,234.50')
  assert.equal(F.formatNombre(1234567, 'fr'), '1 234 567')
  assert.equal(F.formatNombre(12.3, 'fr', 0, 2), '12,3')
  assert.equal(F.formatNombre(12, 'en', 0, 2), '12')
  assert.equal(F.formatNombre(-1234.567, 'en', 2), '-1,234.57')
  assert.equal(F.formatNombre(999.999, 'fr', 2), '1 000,00')
})

test('aucun écran n’appelle toLocale… (sans Intl, le résultat est en anglais brut)', () => {
  const fichiers = []
  const parcourir = (dos) => {
    for (const n of fs.readdirSync(dos, { withFileTypes: true })) {
      const p = path.join(dos, n.name)
      if (n.isDirectory()) parcourir(p)
      else if (/\.(ts|html)$/.test(n.name)) fichiers.push(p)
    }
  }
  parcourir(racine)
  const fautifs = fichiers.filter((f) => /\.toLocale(Date|Time)?String\(/.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(fautifs.map((f) => path.relative(racine, f)), [])
})

test('aucun montant affiché avec toFixed (ni espace des milliers ni virgule en français)', () => {
  const fichiers = []
  const parcourir = (dos) => {
    for (const n of fs.readdirSync(dos, { withFileTypes: true })) {
      const p = path.join(dos, n.name)
      if (n.isDirectory()) parcourir(p)
      else if (/\.html$/.test(n.name)) fichiers.push(p)
    }
  }
  parcourir(racine)
  const fautifs = fichiers.filter((f) => /toFixed\(/.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(fautifs.map((f) => path.relative(racine, f)), [])
  for (const f of ['search/espace/recu.component.ts', 'search/espace/fiches.component.ts', 'search/espace/mon-travail.component.ts', 'search/espace/abonnement.component.ts'])
    assert.doesNotMatch(lire(f), /toFixed\(2\)/, f)
})
