// Vraies certifications vérifiées par l'administration (décision de Kevin, 13 déc. ; contrat serveur 0071) :
// choix dans la liste officielle, preuves exigées comme pour l'approbation, statut affiché au titulaire,
// mention « obtenu par la certification X » sur le badge.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const C = {}
Function('require', 'exports', ts.transpileModule(lire('shared/certifications.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), C)

test('statut : vérifiée, refusée, en attente (liste officielle) ; aucun pour une certification hors liste', () => {
  assert.equal(C.statutCertification({ verifiee: true, referentiel: 'ccna' }), 'verifiee')
  assert.equal(C.statutCertification({ verifiee: false, referentiel: 'ccna', motif_refus: 'Numéro introuvable' }), 'refusee')
  assert.equal(C.statutCertification({ verifiee: false, referentiel: 'ccna' }), 'attente')
  assert.equal(C.statutCertification({ verifiee: false, referentiel: null }), null)
  assert.equal(C.statutCertification({ verifiee: true, referentiel: null }), 'verifiee')
})

test('saisie : nom et organisme requis ; liste officielle → numéro ou lien Credly, et les deux dates', () => {
  assert.equal(C.validerCertification({ nom: '', organisme: 'Cisco' }), 'profilPro.champsRequis')
  assert.equal(C.validerCertification({ nom: 'ITIL', organisme: 'Axelos' }), '')
  const base = { nom: 'Cisco CCNA', organisme: 'Cisco', referentiel: 'ccna' }
  assert.equal(C.validerCertification(base), 'profilPro.cert.erreur.preuve')
  assert.equal(C.validerCertification({ ...base, url: 'https://www.credly.com/badges/x' }), 'profilPro.cert.erreur.dates')
  assert.equal(C.validerCertification({ ...base, numero: 'CSCO123', obtenue: '2026-01', expire: '2029-01-15' }), '')
})

test('écrans : liste officielle lue, referentiel envoyé seulement si choisi, motif de refus lu pour soi seulement', () => {
  const s = lire('shared/profil-pro.service.ts')
  assert.match(s, /certification_referentiel\?select=code,nom,organisme,specialite,niveau/)
  assert.match(s, /\.\.\.\(c\.referentiel \? \{ referentiel: c\.referentiel \} : \{\}\)/)
  assert.match(s, /user_id=eq\.\$\{this\.cs\.monId\}&motif_refus=not\.is\.null/)
  const c = lire('search/espace/profil-pro.component.ts')
  assert.match(c, /p\.moi && !p\.horsLigne \? await this\.ps\.refusCertifications\(\)/)
  assert.match(c, /expire_le: this\.date\(f\.expire\)/)
  const h = lire('search/espace/profil-pro.component.html')
  assert.match(h, /p\.moi && !c\.verifiee && statutTexte\(c\)/)
  assert.match(h, /b\.obtenu_par/)
})

test('badges : « obtenu par la certification X » (Mes badges, fiche, vérification) ; clés FR et EN', () => {
  assert.match(lire('shared/espace.service.ts'), /obtenu_par:evidence->>certification/)
  assert.match(lire('search/espace/badges.component.html'), /b\.obtenuPar/)
  assert.match(lire('search/espace/badges.component.ts'), /r\.obtenu_par/)
  const l = lire('shared/langue.service.ts')
  for (const k of ['badges.obtenuPar', 'profilPro.f.expire', 'profilPro.cert.choisir', 'profilPro.cert.autre', 'profilPro.cert.aideListe',
    'profilPro.cert.aideAutre', 'profilPro.cert.erreur.preuve', 'profilPro.cert.erreur.dates', 'profilPro.cert.attente', 'profilPro.cert.refusee'])
    assert.match(l, new RegExp(`'${k.replace(/\./g, '\\.')}': \\{ fr: .+, en: |'${k.replace(/\./g, '\\.')}': \\{\\n`), k)
})
