// Portail de l'apprenant (section 52, migration 0053) : état des devoirs, liens, chemins de fichiers et appels au serveur.
// Même technique que avis-mon-travail : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
function charger(fichier, deps = {}) {
  const source = fs.readFileSync(path.join(__dirname, '../src/app', fichier), 'utf8')
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true,
  }}).outputText
  const exports = {}
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Component: () => c => c, Injectable: () => c => c, Input: () => () => {} }
  Function('require','exports',code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
const portail = charger('shared/portail.service.ts', { '@nativescript/core': { path: { join: (...p) => p.join('/') } }, './fichiers': {} })

test('état d’un devoir : à rendre, en retard, rendu, corrigé', () => {
  const maintenant = Date.parse('2026-12-05T12:00:00Z')
  assert.equal(portail.etatDevoir({ echeance: '2026-12-09T23:59:00Z', mon_rendu: null }, maintenant), 'a_rendre')
  assert.equal(portail.etatDevoir({ echeance: '2026-12-01T23:59:00Z', mon_rendu: null }, maintenant), 'en_retard')
  assert.equal(portail.etatDevoir({ echeance: '2026-12-01T23:59:00Z', mon_rendu: { statut: 'rendu' } }, maintenant), 'rendu')
  assert.equal(portail.etatDevoir({ echeance: '2026-12-09T23:59:00Z', mon_rendu: { statut: 'corrige' } }, maintenant), 'corrige')
})

test('liens https seulement ; fichier rangé dans MON dossier avec un nom nettoyé', () => {
  assert.equal(portail.lienValide('https://exemple.cd/tp1'), true)
  assert.equal(portail.lienValide('http://exemple.cd/tp1'), false)
  assert.equal(portail.lienValide('https://a b'), false)
  assert.equal(portail.lienValide('https://' + 'x'.repeat(500)), false)
  const c = portail.cheminPortail('u-1', 'Certificat médical (Kinshasa).pdf', 1700000000000)
  assert.equal(c, 'u-1/portail/1700000000000-Certificat_medical_Kinshasa_.pdf')
  assert.ok(!portail.cheminPortail('u-1', '../../autre/x.pdf', 1).includes('/../'))
  assert.equal(portail.dateIso(new Date(2026, 11, 5)), '2026-12-05')
})

test('service : bonnes fonctions du serveur, lien invalide refusé avant tout appel', async () => {
  const appels = []
  const cs = { monId: 'u-1', rpc: async (f, p) => { appels.push([f, p]); return [] } }
  const s = new portail.PortailService(cs)
  await s.rendre('dev-1', '  Ma réponse  ', '', null)
  await assert.rejects(s.rendre('dev-1', '', 'http://pas-sur.cd', null))
  await s.justifier('ses-1', '2026-12-01', '  Malade, certificat joint  ', 'u-1/portail/1-c.pdf')
  await s.decider('j-1', false, 'Pièce attendue')
  await s.signalerChangement('ses-1', '2026-12-07', 'deplace', ' Salle occupée ', '2026-12-08', 'Salle B')
  assert.deepEqual(appels.map(a => a[0]), ['rendre_devoir', 'justifier_absence', 'decider_justification', 'signaler_changement_cours'])
  assert.deepEqual(appels[0][1], { p_assignment: 'dev-1', p_texte: 'Ma réponse', p_lien: null, p_chemin: null })
  assert.equal(appels[1][1].p_motif, 'Malade, certificat joint')
  assert.equal(appels[3][1].p_motif, 'Salle occupée')
})
