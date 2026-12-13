// Assistant Sanko : conversation enregistrée, « Parler à un humain » et limite par minute (migration 0050,
// sections 49.4 et 49.5). Même technique que les autres tests : TypeScript transpilé, réseau simulé.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')

class ErreurCompte extends Error { constructor(cle, detail = '') { super(cle); this.cle = cle; this.detail = detail } }
function charger() {
  const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/assistant.service.ts'), 'utf8')
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true,
  }}).outputText
  const exports = {}
  const deps = { '@angular/core': { Injectable: () => c => c }, './compte.service': { ErreurCompte }, './langue.service': {} }
  Function('require', 'exports', code)(id => deps[id] || {}, exports)
  return exports.AssistantService
}
const TEXTES = { 'sanko.salut': 'Bonjour', 'sanko.limite': 'Attendez une minute.', 'sanko.humain.ok': 'Ticket {n}',
  'sanko.humain.vide': 'Posez d’abord votre question', 'sanko.humain.connexion': 'Connectez-vous' }
const langue = { langue: 'fr', t: k => TEXTES[k] || k }

function service(fonctionEdge, rpc = async () => null, connecte = true) {
  const AssistantService = charger()
  const appels = []
  const cs = { connecte, compte: null,
    fonctionEdge: async (n, c) => { appels.push(c); return fonctionEdge(c) },
    rpc: async (f, p) => { appels.push({ rpc: f, ...p }); return rpc(f, p) } }
  const s = new AssistantService(cs, langue)
  s.ouvrir()
  return { s, appels }
}

test('conversation : l’identifiant renvoyé par le serveur est réutilisé au message suivant', async () => {
  const { s, appels } = service(async () => ({ reponse: 'Réponse', conversation_id: 'c-1', restants: 9 }))
  await s.envoyer('Comment passer un examen ?')
  await s.envoyer('Et après ?')
  assert.equal(appels[0].conversation_id, null)
  assert.equal(appels[1].conversation_id, 'c-1')
  assert.equal(s.conversationId, 'c-1')
  s.recommencer()
  assert.equal(s.conversationId, null)
})

test('limite par minute (429) : message clair, l’IA reste active, pas de réponse intégrée', async () => {
  const { s } = service(async () => { throw new ErreurCompte('sanko.limite') })
  await s.envoyer('Question de trop')
  const derniere = s.bulles[s.bulles.length - 1]
  assert.equal(derniere.texte, 'Attendez une minute.')
  assert.equal(derniere.limite, true)
  assert.equal(s.iaEnLigne, true)
})

test('historique puis « Parler à un humain » : la conversation courante est transmise', async () => {
  const { s, appels } = service(
    async (c) => ({ conversation_id: c.conversation_id, transfert: { numero: 'ST-TKT-2026-000004-5', ticket_id: 't-1' } }),
    async () => ({ conversation_id: 'c-9', statut: 'ouverte', transfert: null,
      messages: [{ role: 'user', contenu: 'Mon paiement est bloqué' }, { role: 'assistant', contenu: 'Je regarde.' }] }))
  await s.chargerHistorique()
  assert.deepEqual(s.bulles.map(b => b.auteur), ['sanko', 'moi', 'sanko'])
  assert.equal(s.bulles[1].texte, 'Mon paiement est bloqué')
  await s.parlerHumain()
  const envoi = appels.find(a => a.action === 'transfert')
  assert.deepEqual({ ...envoi }, { action: 'transfert', conversation_id: 'c-9', raison: 'demande', langue: 'fr' })
  assert.equal(s.transfert.numero, 'ST-TKT-2026-000004-5')
  assert.equal(s.bulles[s.bulles.length - 1].texte, 'Ticket ST-TKT-2026-000004-5')
  assert.equal(s.bulles[s.bulles.length - 1].action, 'ticket')
})

test('« Parler à un humain » sans compte ou sans conversation : aucun appel, orientation vers un ticket', async () => {
  const visiteur = service(async () => { throw new Error('ne doit pas être appelé') }, undefined, false)
  await visiteur.s.parlerHumain()
  assert.equal(visiteur.s.bulles[visiteur.s.bulles.length - 1].texte, 'Connectez-vous')
  const connecte = service(async () => { throw new Error('ne doit pas être appelé') })
  await connecte.s.parlerHumain()
  assert.equal(connecte.s.bulles[connecte.s.bulles.length - 1].texte, 'Posez d’abord votre question')
  assert.equal(connecte.appels.length, 0)
})

test('suppression (49.5) : appelle assistant_supprimer sur la conversation courante puis repart à zéro', async () => {
  const { s, appels } = service(async () => ({ reponse: 'Réponse', conversation_id: 'c-5' }), async () => ({ supprimee: true }))
  await s.envoyer('Bonjour')
  assert.equal(await s.supprimer(), true)
  assert.deepEqual({ ...appels.find(a => a.rpc) }, { rpc: 'assistant_supprimer', p_conversation: 'c-5' })
  assert.equal(s.conversationId, null)
  assert.equal(s.bulles[s.bulles.length - 1].texte, 'sanko.supprimer.ok')
})

test('suppression refusée (ticket ouvert) : message clair et lien vers le ticket, conversation gardée', async () => {
  const { s } = service(async () => ({ reponse: 'R', conversation_id: 'c-6' }),
    async () => { throw new ErreurCompte('compte.erreur.inconnue', 'Conversation transmise à l’équipe : suppression possible une fois le ticket résolu') })
  await s.envoyer('Bonjour')
  assert.equal(await s.supprimer(), false)
  assert.equal(s.conversationId, 'c-6')
  const b = s.bulles[s.bulles.length - 1]
  assert.equal(b.texte, 'sanko.supprimer.refus')
  assert.equal(b.action, 'ticket')
})
