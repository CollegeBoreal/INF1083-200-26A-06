// Messagerie de mission (migration 0054) : écran search/espace/messages et règles shared/messagerie.
// Même technique que vues-profil : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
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
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Component: () => c => c, Input: () => () => {} }
  Function('require','exports',code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
const regles = charger('shared/messagerie.ts')
const zone = { run: fn => fn() }
const langue = { base: 'fr', t: k => k }
const MISSION = '0b9c1f4e-2d3a-4c5b-8e7f-1a2b3c4d5e6f'

function ecran(rpc, docs = []) {
  const { MessagesComponent } = charger('search/espace/messages.component.ts', {
    '../../shared/messagerie': regles,
    '@nativescript/core': { Dialogs: { alert: async () => {}, action: async () => docs[0] && docs[0].titre } },
    '../../shared/fichiers': { ouvrirFichier() {} },
  })
  const appels = []
  const cs = { rpc: async (f, p) => { appels.push([f, p]); return rpc(f, p) } }
  const ds = { liste: async () => docs, telecharger: async () => '/tmp/x' }
  const page = new MessagesComponent({ snapshot: { params: { demande: MISSION } } }, langue, cs, ds, zone)
  return { page, appels }
}
const FIL = (extra = {}) => ({ demande: MISSION, numero: 'ST-DEM-1', titre: 'Câblage', moi: 'entreprise', peut_ecrire: true,
  non_lus: 2, messages: [{ id: 1, cote: 'professionnel', moi: false, auteur: 'Mbuyi', contenu: 'Bonjour', lu: false, date: '2026-12-05T10:00:00Z' }], ...extra })

test('règles : texte vide ou trop long refusé, documents PDF/JPEG/PNG non refusés seulement, lien de notification', () => {
  assert.equal(regles.texteEnvoyable('   '), false)
  assert.equal(regles.texteEnvoyable('x'.repeat(2001)), false)
  assert.equal(regles.texteEnvoyable(' Bonjour '), true)
  assert.equal(regles.documentJoignable({ mime: 'application/pdf', statut: 'verifie' }), true)
  assert.equal(regles.documentJoignable({ mime: 'video/mp4', statut: 'verifie' }), false)
  assert.equal(regles.documentJoignable({ mime: 'image/png', statut: 'refuse' }), false)
  assert.equal(regles.missionDuLien('messages/' + MISSION.toUpperCase()), MISSION)
  assert.equal(regles.missionDuLien('messages/ST-DEM-1'), null)
  assert.equal(regles.missionDuLien('https://exemple.com/messages/' + MISSION), null)
})

test('écran : ouvrir le fil le marque lu ; l’administration (litige) ne le marque pas', async () => {
  const a = ecran(async f => (f === 'mission_thread' ? FIL() : null))
  await a.page.ngOnInit()
  assert.deepEqual(a.appels.map(x => x[0]), ['mission_thread', 'mark_mission_messages_read'])
  const b = ecran(async f => (f === 'mission_thread' ? FIL({ moi: 'administration', peut_ecrire: false }) : null))
  await b.page.ngOnInit()
  assert.deepEqual(b.appels.map(x => x[0]), ['mission_thread'])
  assert.equal(b.page.peutEnvoyer, false)
})

test('écran : envoi avec pièce jointe choisie parmi mes documents, puis rechargement', async () => {
  const docs = [{ id: 'doc-1', titre: 'Plan', mime: 'application/pdf', statut: 'soumis' }]
  const { page, appels } = ecran(async f => (f === 'mission_thread' ? FIL({ non_lus: 0 }) : 42), docs)
  await page.ngOnInit()
  page.texte = '  Voici le plan.  '
  await page.joindre()
  assert.equal(page.piece.id, 'doc-1')
  await page.envoyer()
  const envoi = appels.find(x => x[0] === 'send_mission_message')
  assert.deepEqual(envoi[1], { p_request: MISSION, p_contenu: 'Voici le plan.', p_document: 'doc-1' })
  assert.equal(page.texte, '')
  assert.equal(page.piece, null)
  assert.equal(appels.filter(x => x[0] === 'mission_thread').length, 2)
})
