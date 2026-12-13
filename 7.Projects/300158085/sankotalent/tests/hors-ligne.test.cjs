// Hors ligne (12 décembre 2026, documentation de reprise section 19) : file de synchronisation et brouillons.
// Même technique que les autres tests : TypeScript transpilé, NativeScript simulé.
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
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Injectable: () => c => c, Component: () => c => c }
  Function('require', 'exports', code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}

const F = charger('shared/file-synchro.ts')
const reseau = Object.assign(new Error('compte.erreur.reseau'), { cle: 'compte.erreur.reseau' })
const refus = Object.assign(new Error('refus'), { cle: 'compte.erreur.inconnue', detail: 'Ville inconnue' })
const temporaire = e => e && e.cle === 'compte.erreur.reseau'

// ---------- 1. Logique pure ----------
test('file : une même clé remplace l’ancienne opération (pas de doublon, la dernière gagne)', () => {
  let f = F.ajouter([], 'dossier', 'dossier', { v: 1 })
  f = F.ajouter(f, 'suggestion', 's-1', { t: 'a' })
  f = F.ajouter(f, 'dossier', 'dossier', { v: 2 })
  assert.equal(f.length, 2)
  assert.deepEqual(f.map(o => o.cle), ['s-1', 'dossier'])
  assert.equal(f[1].donnees.v, 2)
})

test('file : envoi dans l’ordre, les opérations réussies disparaissent', async () => {
  const ordre = []
  const f = F.ajouter(F.ajouter([], 'a', 'a', 1), 'b', 'b', 2)
  const bilan = await F.vider(f, op => { ordre.push(op.cle); return Promise.resolve() }, temporaire)
  assert.deepEqual(ordre, ['a', 'b'])
  assert.equal(bilan.envoyees, 2)
  assert.equal(bilan.file.length, 0)
})

test('file : coupure réseau → arrêt, tout est gardé, essais inchangés', async () => {
  const appels = []
  const f = F.ajouter(F.ajouter([], 'a', 'a', 1), 'b', 'b', 2)
  const bilan = await F.vider(f, op => { appels.push(op.cle); return Promise.reject(reseau) }, temporaire)
  assert.deepEqual(appels, ['a'])
  assert.equal(bilan.arretReseau, true)
  assert.deepEqual(bilan.file.map(o => [o.cle, o.essais]), [['a', 0], ['b', 0]])
})

test('file : refus du serveur → essai compté, échec visible après 3 essais, la suite continue', async () => {
  let f = F.ajouter(F.ajouter([], 'a', 'a', 1), 'b', 'b', 2)
  const exec = op => (op.cle === 'a' ? Promise.reject(refus) : Promise.resolve())
  let bilan = await F.vider(f, exec, temporaire)
  assert.equal(bilan.envoyees, 1)
  assert.deepEqual(bilan.file.map(o => [o.cle, o.essais, !!o.echec]), [['a', 1, false]])
  assert.equal(bilan.file[0].erreur, 'Ville inconnue')
  bilan = await F.vider(bilan.file, exec, temporaire)
  bilan = await F.vider(bilan.file, exec, temporaire)
  assert.equal(bilan.file[0].echec, true)
  assert.equal(F.enAttente(bilan.file).length, 0)
  assert.equal(F.echecs(bilan.file).length, 1)
  // Une opération en échec n'est plus renvoyée
  const appels = []
  await F.vider(bilan.file, op => { appels.push(op.cle); return Promise.resolve() }, temporaire)
  assert.deepEqual(appels, [])
})

test('file : type sans gestionnaire → gardé tel quel', async () => {
  const f = F.ajouter([], 'inconnu', 'x', 1)
  const bilan = await F.vider(f, () => null, temporaire)
  assert.equal(bilan.file.length, 1)
  assert.equal(bilan.envoyees, 0)
})

test('fusionner : une opération ajoutée pendant l’envoi remplace la même clé ; une retirée pendant l’envoi reste retirée', () => {
  const depart = F.ajouter(F.ajouter([], 'dossier', 'dossier', { v: 1 }), 's', 's-1', {})
  const reste = depart // rien n'est parti (coupure)
  const nouvelle = F.ajouter([], 'dossier', 'dossier', { v: 2 })[0]
  const actuelle = [depart[1], nouvelle] // s-1 toujours là, dossier v1 remplacé par v2 pendant l'envoi
  const f = F.fusionner(depart, reste, actuelle)
  assert.deepEqual(f.map(o => [o.cle, o.donnees.v]), [['s-1', undefined], ['dossier', 2]])
  const sansS = F.fusionner(depart, reste, [depart[0]]) // s-1 retirée par la personne pendant l'envoi
  assert.deepEqual(sansS.map(o => o.cle), ['dossier'])
})

// ---------- 2. Service : stockage, réseau, brouillons ----------
function service({ type = 'wifi', valeurs = {} } = {}) {
  let surveillant = null
  const types = { none: 0, wifi: 1, mobile: 2 }
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 },
    ApplicationSettings: {
      getString: (k, d) => (k in valeurs ? valeurs[k] : d),
      setString: (k, v) => { valeurs[k] = v },
      remove: k => { delete valeurs[k] },
    },
    Connectivity: { connectionType: types, getConnectionType: () => types[type], startMonitoring: f => { surveillant = f } },
  }
  const { HorsLigneService, erreurTemporaire } = charger('shared/hors-ligne.service.ts', {
    '@nativescript/core': core, './file-synchro': F,
  })
  const hl = new HorsLigneService({ run: f => f() })
  return { hl, valeurs, reseau: t => surveillant(types[t]), erreurTemporaire }
}

test('service : la file survit au redémarrage (stockée sur le téléphone)', () => {
  const { hl, valeurs } = service()
  hl.mettreEnFile('dossier', 'dossier', { v: 1 })
  const { hl: apres } = service({ valeurs })
  assert.equal(apres.attente.length, 1)
  assert.equal(apres.attente[0].donnees.v, 1)
})

test('service : hors ligne au démarrage, envoi automatique au retour du réseau', async () => {
  const { hl, reseau } = service({ type: 'none' })
  assert.equal(hl.enLigne, false)
  const envoyes = []
  hl.gerer('dossier', d => { envoyes.push(d.v); return Promise.resolve() })
  hl.mettreEnFile('dossier', 'dossier', { v: 7 })
  reseau('mobile')
  await new Promise(r => setImmediate(r))
  assert.equal(hl.enLigne, true)
  assert.deepEqual(envoyes, [7])
  assert.equal(hl.file.length, 0)
})

test('service : un ajout pendant l’envoi n’est pas perdu', async () => {
  const { hl } = service()
  let liberer
  hl.gerer('dossier', () => new Promise(r => { liberer = r }))
  hl.gerer('suggestion', () => Promise.resolve())
  hl.mettreEnFile('dossier', 'dossier', { v: 1 })
  const envoi = hl.synchroniser()
  hl.mettreEnFile('suggestion', 's-1', { texte: 'x' })
  liberer()
  assert.equal(await envoi, 1)
  assert.deepEqual(hl.file.map(o => o.cle), ['s-1'])
})

test('service : erreurs temporaires = réseau, serveur indisponible, session', () => {
  const { erreurTemporaire } = service()
  assert.equal(erreurTemporaire({ cle: 'compte.erreur.reseau' }), true)
  assert.equal(erreurTemporaire({ cle: 'compte.erreur.session' }), true)
  assert.equal(erreurTemporaire({ cle: 'compte.erreur.inconnue' }), false)
  assert.equal(erreurTemporaire(new Error('x')), false)
})

test('brouillons : garder, relire avec la date, effacer', () => {
  const { hl } = service()
  assert.equal(hl.lireBrouillon('t'), null)
  hl.garderBrouillon('t', { sujet: 'Wi-Fi', message: 'coupé' })
  const b = hl.lireBrouillon('t')
  assert.deepEqual(b.valeur, { sujet: 'Wi-Fi', message: 'coupé' })
  assert.ok(!Number.isNaN(Date.parse(b.date)))
  hl.effacerBrouillon('t')
  assert.equal(hl.lireBrouillon('t'), null)
})
