// Monnaie de la mission (décision de Kevin : USD ou CDF choisie par l'entreprise à la publication, gardée
// sans conversion ; serveur 0069 service_requests.devise, 0070 jalons et paiement dans cette monnaie).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const F = {}
Function('require', 'exports', 'Intl', ts.transpileModule(lire('shared/formats.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), F, undefined)

test('montant dans la monnaie de la mission', () => {
  assert.equal(F.montantDevise(1234.5, 'USD', 'fr'), '1 234,50 USD')
  assert.equal(F.montantDevise(250000, 'CDF', 'fr'), '250 000 CDF')
  assert.equal(F.montantDevise(250000.5, 'CDF', 'en'), '250,000.5 CDF')
  assert.equal(F.montantDevise(10, undefined, 'en'), '10.00 USD')
})

test('écran des demandes : choix USD/CDF à la publication, lu et utilisé pour afficher et payer', () => {
  const c = lire('search/espace/demandes-entreprise.component.ts')
  assert.match(c, /devise: f\.devise/)
  assert.match(c, /select=id,public_id,title,specialization,urgency,city,status,created_at,assigned_to,devise,/)
  assert.match(c, /p_currency: d\.devise \|\| 'USD'/)
  const h = lire('search/espace/demandes-entreprise.component.html')
  assert.match(h, /\['USD', 'CDF'\]/)
  assert.doesNotMatch(h, /usd\(/)
})

test('Mon travail : urgence de la liste de garde dans la monnaie de la mission (my_on_call, 0070)', () => {
  const h = lire('search/espace/mon-travail.component.html')
  assert.match(h, /montantMission\(p\.montant_usd, p\.devise\)/)
  assert.match(lire('search/espace/mon-travail.component.ts'), /montantDevise\(Number\(n \|\| 0\), devise, this\.l\.base\)/)
})
