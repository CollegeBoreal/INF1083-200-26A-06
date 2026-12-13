// Rapport d'intervention (décision de Kevin « Oui, ajouter le rapport », 13 déc. ; contrat serveur 0073) :
// travail effectué, pièces, photos dans le dossier de la mission ; un rapport par jalon ; lu par l'entreprise.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const racine = path.join(__dirname, '../src/app')
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8')
const R = {}
Function('require', 'exports', ts.transpileModule(lire('shared/rapport-intervention.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), R)

test('modifiable pendant le travail ou à la livraison seulement (mêmes statuts que le serveur)', () => {
  assert.equal(R.rapportModifiable('fonds_reserves'), true)
  assert.equal(R.rapportModifiable('livre'), true)
  for (const s of ['en_attente', 'valide', 'verse', 'litige']) assert.equal(R.rapportModifiable(s), false, s)
})

test('pièces : lignes vides ignorées, quantité avec virgule ; règles du serveur', () => {
  const p = R.lirePieces([{ designation: ' Câble RJ45 ', quantite: '2' }, { designation: '', quantite: '' }, { designation: 'Gaine', quantite: '1,5' }])
  assert.deepEqual(p, [{ designation: 'Câble RJ45', quantite: 2 }, { designation: 'Gaine', quantite: 1.5 }])
  const t = 'Remplacement du commutateur et tests.'
  assert.equal(R.validerRapport('Trop court', [], 0), 'interv.erreur.travail')
  assert.equal(R.validerRapport(t, p, 0), '')
  assert.equal(R.validerRapport(t, [{ designation: 'X', quantite: 1 }], 0), 'interv.erreur.piece')
  assert.equal(R.validerRapport(t, [{ designation: 'Vis', quantite: 0 }], 0), 'interv.erreur.piece')
  assert.equal(R.validerRapport(t, Array.from({ length: 51 }, () => ({ designation: 'Vis', quantite: 1 })), 0), 'interv.erreur.pieces')
  assert.equal(R.validerRapport(t, [], 11), 'interv.erreur.photos')
})

test('photos dans le dossier de la mission (exigé par le serveur) ; lecture des rapports', () => {
  assert.equal(R.cheminPhoto('0b5c9e2a-1111-2222-3333-444455556666', 1700000000000, 2), '0b5c9e2a-1111-2222-3333-444455556666/1700000000000-2.jpg')
  const [r] = R.lireRapports([{ jalon: 2, titre_jalon: 'Câblage', statut_jalon: 'livre', travail: 'x'.repeat(25), pieces: [{ designation: 'Vis', quantite: 4 }], photos: ['m/1.jpg'], envoye_le: '2026-12-13T10:00:00Z', modifie_le: null, auteur: 'ST-PRO-1' }])
  assert.equal(r.jalon, 2)
  assert.deepEqual(r.pieces, [{ designation: 'Vis', quantite: 4 }])
  assert.deepEqual(r.photos, ['m/1.jpg'])
  assert.deepEqual(R.lireRapports(null), [])
})

test('écrans et appels : submit_intervention_report, intervention_reports_for, espace « interventions », accès', () => {
  const s = lire('shared/rapport-intervention.service.ts')
  assert.match(s, /submit_intervention_report', \{ p_milestone: jalon, p_travail: travail\.trim\(\), p_pieces: pieces, p_photos: photos \}/)
  assert.match(s, /intervention_reports_for', \{ p_request: mission \}/)
  assert.match(lire('shared/rapport-intervention.ts'), /ESPACE_PHOTOS = 'interventions'/)
  const r = lire('search/search-routing.module.ts')
  assert.match(r, /path: 'rapport-intervention\/:mission\/:jalon'.*acces: 'mon-travail'/)
  assert.match(r, /path: 'rapports-intervention\/:mission'.*acces: 'demandes'/)
  assert.match(lire('search/espace/mon-travail.component.html'), /\['\.\.\/rapport-intervention', r\.mission, r\.jalon\]/)
  assert.match(lire('search/espace/demandes-entreprise.component.html'), /\['\.\.\/rapports-intervention', d\.id\]/)
  // photos envoyées puis rapport refusé : effacées ; photos retirées : effacées après l'envoi
  const c = lire('search/espace/rapport-intervention.component.ts')
  assert.match(c, /deposees\.map\(\(c\) => this\.rs\.supprimerPhoto\(c\)/)
  assert.match(c, /this\.retirees\.map\(\(c\) => this\.rs\.supprimerPhoto\(c\)/)
})

test('notification « rapport d’intervention reçu » (lien « missions ») : ouvre les demandes d’intervention de l’entreprise', () => {
  const c = lire('search/espace/notifications.component.ts')
  assert.match(c, /missions: 'demandes', profil: 'profil-pro', garde: 'mon-travail'/)
  assert.match(lire('shared/langue.service.ts'), /'notif\.ouvrir\.demandes': \{ fr: /)
  // chaque écran visé par un lien du serveur existe dans l'app
  const bloc = /ECRANS: Record<string, string> = \{([\s\S]*?)\n  \}/.exec(c)[1]
  const cibles = [...bloc.matchAll(/: '([a-z-]+)'/g)].map((m) => m[1])
  const routes = lire('search/search-routing.module.ts')
  for (const e of cibles) assert.match(routes, new RegExp(`path: '${e}'`), e)
  assert.equal(cibles.length, 16)
})
