// Vraies factures des missions (décision de Kevin « Vraies factures », 13 déc. ; contrat serveur 0069) :
// numéro SKV-AAAA-0001, vendeur et client figés, lignes, HT, taxe, TTC dans la monnaie de la mission
// (USD ou CDF, sans conversion) ; annulation seulement par note de crédit de l'administration,
// l'entreprise peut la demander (raison de 5 à 1000 caractères).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const charger = (f, deps = {}) => {
  const x = {}
  Function('require', 'exports', ts.transpileModule(lire(f), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)((id) => deps[id] || {}, x)
  return x
}
const FORMATS = charger('shared/formats.ts')
const F = charger('shared/factures.ts', { './formats': FORMATS })

// Forme renvoyée par invoice_json (0069)
const brut = {
  id: 'x', numero: 'SKV-2026-0001', emise_le: '2026-12-13T10:00:00Z', langue: 'fr', devise: 'USD', statut: 'emise',
  vendeur: { nom_officiel: null, adresse: null, rccm: null, id_nat: null, nif: null, telephone: null, courriel: null },
  client: { nom: 'Entreprise Démo SARL', numero: 'ST-ENT-2026-000001', rccm: 'CD/KIN/RCCM/1', id_nat: null, ville: 'Kinshasa', province: 'Kinshasa' },
  lignes: [
    { position: 2, designation: 'Configuration', montant: 300 },
    { position: 1, designation: 'Câblage', montant: 1200.5 },
    { mission: 'ST-MIS-2026-000007', titre: 'Réseau du siège' },
  ],
  montant_ht: 1500.5, taxe_taux: 0, montant_taxe: 0, montant_ttc: 1500.5,
  mission: 'ST-MIS-2026-000007', note_credit: null, demande_annulation: null,
}

test('lecture : lignes triées, mission séparée, montants en nombres', () => {
  const f = F.lireFacture(brut)
  assert.equal(f.numero, 'SKV-2026-0001')
  assert.deepEqual(f.lignes.map((l) => l.designation), ['Câblage', 'Configuration'])
  assert.equal(f.titreMission, 'Réseau du siège')
  assert.equal(f.mission, 'ST-MIS-2026-000007')
  assert.equal(f.ttc, 1500.5)
  assert.equal(f.vendeurIncomplet, true)
  assert.equal(F.lireFacture({ ...brut, vendeur: { nom_officiel: 'SANKOVEYA SARL', adresse: 'Kinshasa' } }).vendeurIncomplet, false)
})

test('montants : monnaie de la facture, sans conversion', () => {
  assert.equal(F.montantFacture(1500.5, 'USD', 'fr'), '1 500,50 $ US')
  assert.equal(F.montantFacture(1500.5, 'USD', 'en'), 'US$1,500.50')
  assert.equal(F.montantFacture(250000, 'CDF', 'fr'), '250 000 FC')
  assert.equal(F.montantFacture(250000, 'CDF', 'en'), '250,000 FC')
})

test('statut : émise, annulation demandée, annulée par note de crédit', () => {
  assert.equal(F.statutFacture(F.lireFacture(brut)), 'emise')
  assert.equal(F.statutFacture(F.lireFacture({ ...brut, demande_annulation: { statut: 'ouverte', raison: 'Erreur', date: '2026-12-13' } })), 'demandee')
  assert.equal(F.statutFacture(F.lireFacture({ ...brut, demande_annulation: { statut: 'refusee', raison: 'Erreur', date: '2026-12-13' } })), 'refusee')
  assert.equal(F.statutFacture(F.lireFacture({ ...brut, statut: 'annulee', note_credit: { numero: 'SKV-NC-2026-0001', emise_le: '2026-12-14', raison: 'Doublon', montant_ttc: -1500.5 } })), 'annulee')
})

test('demande d’annulation : raison de 5 à 1000 caractères, seulement pour une facture émise sans demande ouverte', () => {
  assert.equal(F.validerRaison('  abc '), 'factures.erreur.raison')
  assert.equal(F.validerRaison('x'.repeat(1001)), 'factures.erreur.raison')
  assert.equal(F.validerRaison('Montant erroné'), '')
  assert.equal(F.peutDemanderAnnulation(F.lireFacture(brut)), true)
  assert.equal(F.peutDemanderAnnulation(F.lireFacture({ ...brut, demande_annulation: { statut: 'ouverte' } })), false)
  assert.equal(F.peutDemanderAnnulation(F.lireFacture({ ...brut, demande_annulation: { statut: 'refusee' } })), true)
  assert.equal(F.peutDemanderAnnulation(F.lireFacture({ ...brut, statut: 'annulee' })), false)
})

test('écrans : route, accès entreprise, entrée de menu, appels du contrat 0069', () => {
  assert.match(lire('search/search-routing.module.ts'), /path: 'factures'/)
  assert.match(lire('search/search-routing.module.ts'), /path: 'facture\/:numero'/)
  assert.match(lire('shared/acces.ts'), /factures: \['entreprise', 'admin'\]/)
  assert.match(lire('search/search.component.ts'), /route: 'factures'/)
  const s = lire('shared/factures.service.ts')
  for (const f of ['my_invoices', 'invoice_detail', 'request_invoice_cancellation']) assert.match(s, new RegExp(`'${f}'`))
  const html = lire('search/espace/facture.component.html')
  assert.match(html, /factures\.vendeurIncomplet/)
  assert.match(html, /SIMULATION|factures\.simulation/)
})

test('notifications : les liens « badges » et « factures » s’ouvrent', () => {
  const n = lire('search/espace/notifications.component.ts')
  assert.match(n, /badges: 'badges', factures: 'factures'/)
})

// PDF (étape 36) : la vue de la facture est imprimée sur des pages A4, mise à l'échelle de la largeur utile
test('PDF : pages A4, échelle et nombre de pages', () => {
  const P = charger('shared/pdf.ts', { '@nativescript/core': { isIOS: true } })
  const a = P.decoupage(360, 700)
  assert.equal(a.pages, 2) // 700 pt × échelle 1,453 ≈ 1017 pt > 769 pt utiles
  assert.ok(Math.abs(a.echelle - (595.28 - 72) / 360) < 1e-9)
  assert.equal(P.decoupage(360, 300).pages, 1)
  assert.equal(P.decoupage(0, 0).pages, 1)
  assert.equal(P.nomPdf('SKV-2026-0001', 'fr'), 'Facture-SKV-2026-0001.pdf')
  assert.equal(P.nomPdf('SKV-2026-0001', 'en'), 'Invoice-SKV-2026-0001.pdf')
  assert.match(lire('search/espace/facture.component.html'), /class="bouton"[^>]*\(tap\)="telechargerPdf\(\)"/)
})
