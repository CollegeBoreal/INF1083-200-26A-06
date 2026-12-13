// Alertes WhatsApp en SIMULATION (12 décembre 2026) : numéro, consentement, aperçus. Aucun envoi réel.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/whatsapp.ts'), 'utf8')
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const W = {}
Function('require', 'exports', code)(() => ({}), W)

test('numéro : formats congolais acceptés et normalisés en +243', () => {
  assert.equal(W.normaliserNumero('+243 81 234 5678'), '+243812345678')
  assert.equal(W.normaliserNumero('0812345678'), '+243812345678')
  assert.equal(W.normaliserNumero('00243812345678'), '+243812345678')
  assert.equal(W.numeroValide('+243 81-234-5678'), true)
  assert.equal(W.numeroValide('0812345678'), true)
})

test('numéro : refusés (trop court, trop long en RDC, sans indicatif, lettres)', () => {
  for (const n of ['', '+24381234', '+2438123456789', '812345678', '+243 81 ABC 5678', '+0123456789'])
    assert.equal(W.numeroValide(n), false, n)
  assert.equal(W.numeroValide('+14165551234'), true) // Canada
})

test('numéro masqué dans l’aperçu', () => {
  assert.equal(W.numeroMasque('+243812345678'), '+243 ••• ••• 678')
})

test('aperçus : rien sans consentement ; sinon, dans l’ordre, dans la langue', () => {
  const r = { consentement: false, numero: '+243812345678', evenements: ['paiement', 'examen'] }
  assert.deepEqual(W.apercus(r, 'fr'), [])
  const a = W.apercus({ ...r, consentement: true }, 'en')
  assert.deepEqual(a.map(x => x.evenement), ['examen', 'paiement'])
  assert.match(a[1].texte, /never cash/)
  assert.match(W.apercus({ ...r, consentement: true }, 'fr')[1].texte, /jamais en espèces/)
})

test('réglages : lecture tolérante (vide, JSON cassé, événement inconnu)', () => {
  assert.deepEqual(W.lireReglages(''), W.REGLAGES_PAR_DEFAUT)
  assert.deepEqual(W.lireReglages('{'), W.REGLAGES_PAR_DEFAUT)
  const r = W.lireReglages(JSON.stringify({ consentement: true, numero: '+243812345678', evenements: ['examen', 'pirate'] }))
  assert.deepEqual(r, { consentement: true, numero: '+243812345678', evenements: ['examen'] })
  assert.equal(W.lireReglages(JSON.stringify({ consentement: 'oui' })).consentement, false)
})
