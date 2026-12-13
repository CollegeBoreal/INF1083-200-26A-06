// Reprise d'un examen (12 décembre 2026, docs/REPRISE_EXAMEN.md du site, migration 0056) :
// avant « Commencer », l'app lit mon_etat_examen. Même technique que les autres tests : TypeScript transpilé,
// seules les dépendances natives et réseau sont simulées.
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
  Function('require', 'exports', code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}

const EXAMEN = { id: 'ex-1', publicId: 'ST-EXA-1', specialite: 'reseau', niveau: 'debutant', titre: { fr: 'Réseau' }, nbQuestions: 3, duree: 10, seuil: 70, delaiJours: 7 }

async function page({ etat, confirmer = true }) {
  const dialogues = []
  const { ExamensComponent } = charger('search/examens/examens.component.ts', {
    '@nativescript/core': {
      ApplicationSettings: { getString: (k, d) => d },
      Dialogs: { confirm: async (o) => { dialogues.push(o); return confirmer } },
    },
    '../../shared/categories': { categorieDe: () => '', categorieParCle: () => null, iconeCategorie: () => '' },
    '../../shared/formations': { COULEURS: {} },
    '../../shared/animations': { pulser() {}, apparaitre() {} },
  })
  const appels = { demarrer: 0 }
  const service = {
    examens: async () => [EXAMEN],
    tentatives: async () => [],
    etat: async () => { if (etat instanceof Error) throw etat; return etat },
    demarrer: async () => { appels.demarrer++; return 'nouvelle' },
    messageErreur: () => ({ cle: 'erreur', date: '' }),
  }
  const visites = []
  const routeur = { navigate: async (commandes) => { visites.push(commandes.join('/')); return true } }
  const p = new ExamensComponent({ t: k => k, tr: t => t.fr }, {}, service, routeur, { snapshot: { queryParams: {} } }, { run: f => f() }, { on() {} })
  p.ngOnInit()
  await new Promise(r => setImmediate(r))
  return { p, dialogues, visites, appels }
}

test('reprise : tentative en cours → examen rouvert directement, sans règles ni nouvelle tentative', async () => {
  const { p, dialogues, visites, appels } = await page({ etat: { etat: 'en_cours', tentative: 't-42', seconds_left: 300 } })
  await p.ouvrir({ object: {} }, p.lignes[0])
  assert.deepEqual(visites, ['../examen/t-42'])
  assert.equal(dialogues.length, 0)
  assert.equal(appels.demarrer, 0)
  assert.equal(p.action(p.lignes[0]), 'examen.reprendre')
})

test('reprise : examen terminé → écran de résultat', async () => {
  const { p, dialogues, visites, appels } = await page({ etat: { etat: 'termine', tentative: 't-7', prochaine_tentative: '2026-12-19' } })
  await p.ouvrir({ object: {} }, p.lignes[0])
  assert.deepEqual(visites, ['../resultat/t-7'])
  assert.equal(dialogues.length, 0)
  assert.equal(appels.demarrer, 0)
})

test('reprise : examen disponible → règles puis nouvelle tentative', async () => {
  const { p, dialogues, visites, appels } = await page({ etat: { etat: 'disponible' } })
  await p.ouvrir({ object: {} }, p.lignes[0])
  assert.equal(dialogues.length, 1)
  assert.equal(appels.demarrer, 1)
  assert.deepEqual(visites, ['../examen/nouvelle'])
})

test('reprise : serveur sans mon_etat_examen → comportement d’avant (règles puis démarrage)', async () => {
  const { p, dialogues, visites, appels } = await page({ etat: new Error('404') })
  await p.ouvrir({ object: {} }, p.lignes[0])
  assert.equal(dialogues.length, 1)
  assert.equal(appels.demarrer, 1)
  assert.deepEqual(visites, ['../examen/nouvelle'])
  assert.equal(p.erreur, '')
})

test('reprise : règles refusées → aucune tentative créée', async () => {
  const { p, visites, appels } = await page({ etat: { etat: 'disponible' }, confirmer: false })
  await p.ouvrir({ object: {} }, p.lignes[0])
  assert.equal(appels.demarrer, 0)
  assert.deepEqual(visites, [])
})
