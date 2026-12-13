// Demande de service d'un particulier (migration 0058) : actions par statut, validations, dates, lien de notification.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/demandes-service.ts'), 'utf8')
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
// Module de formats réel (dates et montants sans Intl, comme sur le téléphone)
const FORMATS = {}
Function('require', 'exports', ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/app/shared/formats.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), FORMATS)
const D = {}
Function('require', 'exports', code)((id) => (id === './formats' ? FORMATS : {}), D)

const maintenant = new Date(2026, 11, 12, 10, 0)
const devis = { montant: 50, devise: 'USD' }

test('actions du professionnel : répondre, puis terminer une intervention réservée', () => {
  assert.deepEqual(D.actions({ statut: 'soumise', devis: null }, 'professionnel'), ['repondre', 'annuler'])
  assert.deepEqual(D.actions({ statut: 'devis_envoye', devis }, 'professionnel'), ['annuler'])
  assert.deepEqual(D.actions({ statut: 'reservee', devis }, 'professionnel'), ['terminer', 'annuler'])
  assert.deepEqual(D.actions({ statut: 'terminee', devis }, 'professionnel'), [])
})

test('actions du client : réserver après devis ou acceptation ; paiement simulé seulement avec un devis', () => {
  assert.deepEqual(D.actions({ statut: 'soumise', devis: null }, 'client'), ['annuler'])
  assert.deepEqual(D.actions({ statut: 'devis_envoye', devis }, 'client'), ['reserver', 'annuler'])
  assert.deepEqual(D.actions({ statut: 'acceptee', devis: null }, 'client'), ['reserver', 'annuler'])
  assert.deepEqual(D.actions({ statut: 'reservee', devis }, 'client'), ['payerSimulation', 'annuler'])
  assert.deepEqual(D.actions({ statut: 'reservee', devis: null }, 'client'), ['annuler'])
  assert.deepEqual(D.actions({ statut: 'terminee', devis }, 'client'), ['payerSimulation'])
  for (const s of ['refusee', 'annulee']) assert.deepEqual(D.actions({ statut: s, devis: null }, 'client'), [])
})

test('date et heure : format, futur, limite de 180 jours', () => {
  const d = D.lireDateHeure('2026-12-20 14:30', maintenant)
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()], [2026, 11, 20, 14, 30])
  assert.equal(D.lireDateHeure('2026-12-20', maintenant).getHours(), 9)
  for (const t of ['20/12/2026', '2026-02-30', '2026-12-20 25:00', '']) assert.throws(() => D.lireDateHeure(t, maintenant), /srv.dateFormat/, t)
  assert.throws(() => D.lireDateHeure('2026-12-11 10:00', maintenant), /srv.dateFuture/)
  assert.throws(() => D.lireDateHeure('2027-07-01', maintenant, 180), /srv.date180/)
  assert.ok(D.lireDateHeure('2027-05-01', maintenant, 180))
})

test('demande : limites de la table client_requests', () => {
  const ok = { titre: 'Installer le Wi-Fi', description: 'Couvrir trois chambres et le salon.', ville: 'Kinshasa', urgence: 'normale', devis: true }
  const v = D.validerDemande({ ...ok, adresse: ' ', creneau: '2026-12-15 10:00' }, maintenant)
  assert.equal(v.p_adresse, null)
  assert.equal(v.p_devis, true)
  assert.equal(new Date(v.p_creneau).getDate(), 15)
  assert.equal(D.validerDemande(ok, maintenant).p_creneau, null)
  assert.throws(() => D.validerDemande({ ...ok, titre: 'Wifi' }), /titreLongueur/)
  assert.throws(() => D.validerDemande({ ...ok, description: 'trop court' }), /descriptionLongueur/)
  assert.throws(() => D.validerDemande({ ...ok, ville: '' }), /villeRequise/)
  assert.throws(() => D.validerDemande({ ...ok, urgence: 'demain' }), /urgenceRequise/)
})

test('réponse : un devis exige un montant positif en USD ou CDF ; refuser n’en demande pas', () => {
  assert.equal(D.validerReponse(true, true, '1 250,5', 'CDF', '', '', maintenant).p_montant, 1250.5)
  assert.throws(() => D.validerReponse(true, true, '0', 'USD', '', '', maintenant), /montantRequis/)
  assert.throws(() => D.validerReponse(true, true, '10', 'EUR', '', '', maintenant), /deviseInconnue/)
  assert.equal(D.validerReponse(true, false, '', 'USD', '', '', maintenant).p_montant, null)
  const r = D.validerReponse(false, true, '', 'USD', ' Pas disponible ', '2026-12-20', maintenant)
  assert.deepEqual([r.p_accepter, r.p_montant, r.p_note, r.p_creneau], [false, null, 'Pas disponible', null])
})

test('montant affiché et lien de notification', () => {
  assert.match(D.montant({ montant: 50, devise: 'USD' }, 'fr'), /^50,00 \$ US$/)
  assert.equal(D.montant({ montant: 50, devise: 'USD' }, 'en'), 'US$50.00')
  assert.match(D.montant({ montant: 25000, devise: 'CDF' }, 'fr'), /^25\s000 FC$/)
  const id = '1b4e28ba-2fa1-11d2-883f-0016d3cca427'
  assert.equal(D.demandeDuLien('/espace/demandes/' + id), id)
  assert.equal(D.demandeDuLien('espace/demandes/' + id.toUpperCase()), id)
  assert.equal(D.demandeDuLien('/espace/demandes/abc'), null)
  assert.equal(D.demandeDuLien(null), null)
})
