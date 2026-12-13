// Liste des talents (section 26) : visiteur = liste démonstration intégrée ; personne connectée = fonction
// talents_visibles du serveur (0075). « Hors connexion » seulement quand le réseau manque.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const charger = (f) => ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/app/shared/' + f), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true } }).outputText
const executer = (js, deps) => {
  const m = { exports: {} }
  Function('require', 'module', 'exports', 'SANKOTALENT_CLE_PUBLIQUE', js)((n) => deps[n] || {}, m, m.exports, '')
  return m.exports
}
const ts_ = executer(charger('talents-serveur.ts'), {})
const js = charger('data.service.ts')
class ErreurCompte extends Error { constructor(cle) { super(cle); this.cle = cle } }
const UUID = '0b6f3c2e-1d4a-4f7b-9c8e-2a5d6e7f8a9b'
const ligne = { id: UUID, numero: 'ST-1', nom: 'Patrick M.', ville: 'Kinshasa', province: 'Kinshasa', titre: '', specialite: 'reseaux',
  niveau: 'confirme', disponibilite: 'disponible', badges: [{ cle: 'ccna', nom_fr: 'Réseau vérifié', nom_en: 'Verified network' }] }

function service(rpc, compte = { connecte: true, email: 'a@x.cd' }, reglages = {}) {
  const appels = []
  const deps = {
    '@angular/core': { Injectable: () => (c) => c, NgZone: class {} },
    '@nativescript/core': {
      Http: { request: async () => { throw new Error('non appelé') } },
      ApplicationSettings: {
        getString: (k, d) => (k in reglages ? reglages[k] : d), setString: (k, v) => (reglages[k] = v),
        remove: (k) => delete reglages[k],
      },
    },
    './compte.service': { URL_SUPABASE: 'https://x.supabase.co', ErreurCompte },
    './categories': { appliquerSpecialites: () => true, categorieParCle: (c) => (c === 'reseaux' ? { nom: { fr: 'Réseaux', en: 'Networks' } } : null) },
    './talents-serveur': ts_,
  }
  const cs = { ...compte, rpc: async (f, p) => { appels.push([f, p]); return rpc(f, p) } }
  const d = new (executer(js, deps).DataService)({ run: (f) => f() }, cs)
  return { d, cs, appels, reglages }
}

test('visiteur : liste démonstration, aucun appel au serveur', async () => {
  const { d, appels } = service(async () => [ligne], { connecte: false, email: '' })
  assert.equal(await d.actualiser(), false)
  assert.equal(appels.length, 0)
  assert.equal(d.derniereMiseAJour, null)
  assert.equal(d.getItems()[0].name, 'Patrick Mbuyi')
})

test('connecté : liste du serveur, sans courriel, fiche par uuid', async () => {
  const { d, appels } = service(async () => [ligne])
  assert.equal(await d.actualiser(), true)
  assert.deepEqual(appels[0], ['talents_visibles', { p_specialite: null, p_limite: 100 }])
  const t = d.getItems()[0]
  assert.equal(t.name, 'Patrick M.')
  assert.equal(t.uuid, UUID)
  assert.equal(t.email, '')
  assert.deepEqual(t.specialite, { fr: 'Réseaux', en: 'Networks' })
  assert.equal(t.ville, 'Kinshasa, Kinshasa')
  assert.deepEqual(t.badges, [{ fr: 'Réseau vérifié', en: 'Verified network' }])
  assert.ok(d.derniereMiseAJour > 0)
})

test('réseau coupé : bandeau « Hors connexion », liste gardée', async () => {
  const { d } = service(async () => { throw new ErreurCompte('compte.erreur.reseau') })
  assert.equal(await d.actualiser(), false)
  assert.equal(d.horsLigne, true)
  assert.equal(d.getItems()[0].name, 'Patrick Mbuyi')
})

test('refus du serveur (entreprise non vérifiée) : pas de bandeau hors connexion', async () => {
  const { d } = service(async () => { throw new ErreurCompte('compte.erreur.inconnue') })
  assert.equal(await d.actualiser(), false)
  assert.equal(d.horsLigne, false)
})

test('réponse illisible : rien remplacé', async () => {
  const { d } = service(async () => [{ id: 'pas-un-uuid', nom: 'X' }])
  assert.equal(await d.actualiser(), false)
  assert.equal(d.derniereMiseAJour, null)
})

test('déconnexion : retour à la liste démonstration et cache effacé', async () => {
  const { d, cs, reglages } = service(async () => [ligne])
  await d.actualiser()
  assert.ok(reglages['talents.serveur.v1'])
  cs.connecte = false
  cs.email = ''
  assert.equal(d.getItems()[0].name, 'Patrick Mbuyi')
  assert.equal(d.derniereMiseAJour, null)
  assert.equal(reglages['talents.serveur.v1'], undefined)
})

test('connexion : la liste du serveur se charge d’elle-même, une seule tentative si le serveur refuse', async () => {
  const { d, appels } = service(async () => { throw new ErreurCompte('compte.erreur.inconnue') })
  d.getItems()
  await new Promise((r) => setImmediate(r))
  d.getItems()
  await new Promise((r) => setImmediate(r))
  assert.equal(appels.length, 1)
})

test('cache : relu pour le même compte, ignoré pour un autre compte', () => {
  const cache = () => ({ 'talents.serveur.v1': JSON.stringify({ compte: 'a@x.cd', date: 5, lignes: [ligne] }) })
  const autre = service(async () => [], { connecte: true, email: 'b@x.cd' }, cache()).d
  assert.equal(autre.derniereMiseAJour, null)
  const meme = service(async () => [], { connecte: true, email: 'a@x.cd' }, cache()).d
  assert.equal(meme.derniereMiseAJour, 5)
  assert.equal(meme.getItems()[0].name, 'Patrick M.')
})

test('déconnexion efface aussi la liste dans le service de compte', () => {
  const c = fs.readFileSync(path.join(__dirname, '../src/app/shared/compte.service.ts'), 'utf8')
  assert.match(c, /ApplicationSettings\.remove\('talents\.serveur\.v1'\)/)
})

test('liste intégrée marquée « démonstration » (décision de Kevin du 13 déc.), aussi hors connexion', () => {
  const l = fs.readFileSync(path.join(__dirname, '../src/app/shared/langue.service.ts'), 'utf8')
  assert.match(l, /'talents\.integree': \{ fr: 'Démonstration : profils fictifs/)
  const h = fs.readFileSync(path.join(__dirname, '../src/app/home/home.component.ts'), 'utf8')
  assert.match(h, /talents\.horsLigneCourt'\)\} · \$\{this\.l\.t\('talents\.integree'\)/)
})
