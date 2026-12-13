// Contrat des écrans mobiles, sans simulateur : seules les dépendances natives et réseau sont simulées.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
function charger(fichier, deps = {}) {
  const source = fs.readFileSync(path.join(__dirname, '../src/app/search', fichier), 'utf8')
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true,
  }}).outputText
  const exports = {}
  const core = { ChangeDetectionStrategy: { OnPush: 0, Eager: 1 }, Component: () => c => c, Input: () => () => {} }
  Function('require','exports',code)(id => id === '@angular/core' ? core : (deps[id] || {}), exports)
  return exports
}
const zone = { run: fn => fn() }
const langue = { t: k => k, tr: t => t.fr }
const ligne = { examen: { id:'exam', titre:{fr:'Pilote'} }, derniere:null }
const appui = {object:{}}
function liste(confirm, naviguer = async () => true) {
  const visites = [], creations = []
  const {ExamensComponent} = charger('examens/examens.component.ts', {
    '@nativescript/core': {Dialogs:{confirm}}, '../../shared/animations':{pulser(){}}
  })
  const service = {demarrer: async id => {creations.push(id); return 'tentative'}, messageErreur: () => ({cle:'navigation',date:''})}
  const page = new ExamensComponent(langue,{},service,{navigate:async r=>{visites.push(r); return naviguer(r)}},{},zone,{on(){}})
  return {page,visites,creations}
}
test('deux appuis avant confirmation ne créent qu’une tentative', async () => {
  let liberer, dialogues=0
  const {page,visites,creations}=liste(()=>{dialogues++;return new Promise(resolve=>liberer=resolve)})
  const premier=page.ouvrir(appui,ligne)
  await page.ouvrir(appui,ligne); liberer(true); await premier
  assert.equal(dialogues,1); assert.deepEqual(creations,['exam']);assert.deepEqual(visites,[['../examen','tentative']]);assert.equal(page.occupe,false)
})
test('annuler permet de recommencer sans tentative fantôme',async()=>{
  let ok=false
  const {page,creations}=liste(async()=>ok)
  await page.ouvrir(appui,ligne); assert.deepEqual(creations,[])
  ok=true;await page.ouvrir(appui,ligne);assert.deepEqual(creations,['exam'])
})
test('reprendre et consulter réutilisent la tentative existante',async()=>{
  const {page,visites,creations}=liste(()=>assert.fail())
  for(const statut of ['en_cours','a_corriger','corrigee'])
    await page.ouvrir(appui,{...ligne,derniere:{id:'existante',statut}})
  assert.deepEqual(visites,[['../examen','existante'],['../resultat','existante'],['../resultat','existante']]);assert.deepEqual(creations,[])
})
function resultat(lecture) {
  const {ResultatExamenComponent}=charger('resultat/resultat-examen.component.ts')
  const page=new ResultatExamenComponent(langue,{resultat:lecture,messageErreur:()=>({cle:'reseau'})},zone)
  page.tentative='a';return page
}
test('une nouvelle lecture affiche le résultat après panne puis correction humaine',async()=>{
  const reponses=[Error('offline'),{statut:'a_corriger'},{statut:'corrigee',score:8}]
  const page=resultat(async()=>{const r=reponses.shift();if(r instanceof Error)throw r;return r})
  await page.charger();assert.equal(page.erreur,'reseau')
  await page.charger();assert.equal(page.enCorrection,true);assert.equal(page.erreur,'')
  await page.charger();assert.equal(page.corrige,true);assert.equal(page.resultat.score,8)
})
test('une réponse réseau tardive ne remplace pas le résultat courant',async()=>{
  let terminer
  const page=resultat(id=>id==='a'?new Promise(resolve=>terminer=resolve):Promise.resolve({statut:'corrigee',publicId:'b'}))
  const ancien=page.charger();page.tentative='b';page.ngOnChanges();await Promise.resolve()
  terminer({statut:'a_corriger',publicId:'a'});await ancien
  assert.equal(page.resultat.publicId,'b');assert.equal(page.chargement,false)
})

test('navigation annulée après création : reprise sans nouvelle tentative', async () => {
  let n = 0
  const {page,visites,creations} = liste(async()=>true,async()=>++n>1)
  await page.ouvrir(appui,ligne)
  assert.equal(page.erreur,'examen.erreur.navigation')
  assert.equal(page.action(ligne),'examen.reprendre')
  await page.ouvrir(appui,ligne)
  assert.deepEqual(creations,['exam'])
  assert.deepEqual(visites,[['../examen','tentative'],['../examen','tentative']])
  assert.equal(page.erreur,'')
  assert.equal(page.occupe,false)
})
test('échec de navigation vers résultat existant : erreur et nouvel essai', async () => {
  let n = 0
  const {page,visites,creations} = liste(()=>assert.fail(),async()=>{if(++n===1)throw Error('navigation');return true})
  const existante={...ligne,derniere:{id:'existante',statut:'corrigee'}}
  await page.ouvrir(appui,existante)
  assert.equal(page.erreur,'navigation')
  await page.ouvrir(appui,existante)
  assert.equal(page.erreur,'')
  assert.equal(visites.length,2)
  assert.deepEqual(creations,[])
})
test('la reprise existante est verrouillée pendant la navigation', async ()=>{
  let terminer
  const {page,visites} = liste(()=>assert.fail(),()=>new Promise(resolve=>terminer=resolve))
  const existante={...ligne,derniere:{id:'existante',statut:'en_cours'}}
  const premier=page.ouvrir(appui,existante)
  await page.ouvrir(appui,existante)
  terminer(true)
  await premier
  assert.equal(visites.length,1)
})
test('le résultat ancien disparaît pendant un rechargement puis lors d’un échec',async()=>{
  let n=0, rejeter
  const page=resultat(()=>++n===1?Promise.resolve({statut:'corrigee',score:8}):new Promise((resolve,reject)=>rejeter=reject))
  await page.charger()
  assert.equal(page.corrige,true)
  const lecture=page.charger()
  assert.equal(page.resultat,null)
  assert.equal(page.chargement,true)
  rejeter(Error('offline'))
  await lecture
  assert.equal(page.resultat,null)
  assert.equal(page.erreur,'reseau')
  assert.equal(page.chargement,false)
})
test('effacer la tentative annule une lecture en cours',async()=>{
  let terminer
  const page=resultat(()=>new Promise(resolve=>terminer=resolve))
  const lecture=page.charger()
  page.tentative=''
  page.ngOnChanges()
  terminer({statut:'corrigee',score:8})
  await lecture
  assert.equal(page.resultat,null)
  assert.equal(page.chargement,false)
})
test('seuil fixé à zéro : un thème à zéro n’est pas sous le seuil',()=>{
  const page=resultat(()=>assert.fail())
  page.resultat={statut:'corrigee',seuil:0}
  assert.equal(page.aRevoir({points:0,max:10}),false)
})

test('un retour sur la liste avant sa synchronisation reprend la tentative créée', async () => {
  const { page, visites, creations } = liste(async () => true)
  await page.ouvrir(appui, ligne)
  assert.equal(page.action(ligne), 'examen.reprendre')
  await page.ouvrir(appui, ligne)
  assert.deepEqual(creations, ['exam'])
  assert.deepEqual(visites, [
    ['../examen', 'tentative'],
    ['../examen', 'tentative'],
  ])
})
