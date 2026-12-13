// Travail du 5 décembre : niveaux d'examen, niveau suivant, prochains examens, nouveautés, lien de notification.
// Même technique que parcours-precandidat : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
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
const zone = { run: fn => fn() }
const langue = { t: k => k, tr: t => t.fr }
const appui = { object: {} }
const animations = { '../../shared/animations': { pulser() {}, apparaitre() {}, zoomer() {} } }
const ex = (id, specialite, niveau, publicId = 'ST-EXA-' + id) => ({ id, publicId, specialite, niveau, titre: { fr: id } })
function reglages(valeurs = {}) {
  return { getString: (k, d) => (k in valeurs ? valeurs[k] : d), setString: (k, v) => { valeurs[k] = v }, valeurs }
}

// ---------- 1. Examens : filtre, tri, présélection ----------
const CATALOGUE = [
  ex('r-av', 'reseau', 'avance'), ex('s-deb', 'securite', 'debutant'), ex('r-deb', 'reseau', 'debutant'),
  ex('c-int', 'cloud', 'intermediaire'), ex('s-av', 'securite', 'avance'), ex('r-int', 'reseau', 'intermediaire'),
]
async function examens({ specialite = '', niveau, catalogue = CATALOGUE } = {}) {
  const { ExamensComponent } = charger('search/examens/examens.component.ts', {
    '@nativescript/core': { ApplicationSettings: reglages({ 'profil.specialite': specialite }), Dialogs: {} },
    '../../shared/categories': { categorieDe: t => t.specialite.fr, categorieParCle: () => null, iconeCategorie: () => '' },
    '../../shared/formations': { COULEURS: {} },
    ...animations,
  })
  const service = { examens: async () => catalogue, tentatives: async () => [], messageErreur: () => ({ cle: 'x', date: '' }) }
  const route = { snapshot: { queryParams: niveau === undefined ? {} : { niveau } } }
  const page = new ExamensComponent(langue, {}, service, { navigate: async () => true }, route, zone, { on() {} })
  page.ngOnInit()
  await new Promise(r => setImmediate(r))
  return page
}
const ids = l => l.map(x => x.examen.id)
test('examens : ma spécialité d’abord, puis spécialité, puis débutant < intermédiaire < avancé', async () => {
  const page = await examens({ specialite: 'securite' })
  assert.deepEqual(ids(page.lignes), ['s-deb', 's-av', 'c-int', 'r-deb', 'r-int', 'r-av'])
  assert.equal(page.lignes[0].recommande, true)
  const sans = await examens()
  assert.deepEqual(ids(sans.lignes), ['c-int', 'r-deb', 'r-int', 'r-av', 's-deb', 's-av'])
})
test('examens : niveauxPresents dans l’ordre, choisirNiveau filtre puis « Toutes » rétablit', async () => {
  const page = await examens({ catalogue: CATALOGUE.filter(e => e.niveau !== 'intermediaire') })
  assert.deepEqual(page.niveauxPresents, ['debutant', 'avance'])
  page.choisirNiveau(appui, 'avance')
  assert.deepEqual(ids(page.lignesAffichees), ['r-av', 's-av'])
  page.choisirNiveau(appui, null)
  assert.equal(page.lignesAffichees.length, 4)
})
test('examens : le paramètre « niveau » présélectionne le filtre', async () => {
  const page = await examens({ niveau: 'intermediaire' })
  assert.equal(page.niveau, 'intermediaire')
  assert.deepEqual(ids(page.lignesAffichees), ['c-int', 'r-int'])
})
test('examens : niveau inconnu ou absent du catalogue refusé', async () => {
  for (const niveau of ['inconnu', ['avance'], 'expert']) {
    const page = await examens({ niveau })
    assert.equal(page.niveau, null)
    assert.equal(page.lignesAffichees.length, CATALOGUE.length)
  }
})

// ---------- 2. Résultat : carte « niveau suivant » ----------
async function resultat(lecture, catalogue, examId = 'r-deb', tableau) {
  const { ResultatExamenComponent } = charger('search/resultat/resultat-examen.component.ts', animations)
  const visites = []
  const service = { resultat: async () => lecture, examens: async () => catalogue, examenDeTentative: async () => examId, messageErreur: () => ({ cle: 'r' }) }
  const route = { id: 'route' }
  const compte = { rpc: async (f) => { assert.equal(f, 'candidate_dashboard'); if (tableau instanceof Error) throw tableau; return tableau } }
  const page = new ResultatExamenComponent(langue, service, zone, {}, {}, { navigate: (...a) => visites.push(a) }, route, compte)
  page.tentative = 't'
  await page.charger()
  await new Promise(r => setImmediate(r))
  return { page, visites, route }
}
const REUSSI = { statut: 'corrigee', reussi: true }
test('résultat : après réussite, propose le niveau juste au-dessus dans la même spécialité', async () => {
  const { page } = await resultat(REUSSI, CATALOGUE)
  assert.equal(page.suivant.id, 'r-int')
})
test('résultat : rien après un échec ni sans niveau supérieur', async () => {
  assert.equal((await resultat({ statut: 'corrigee', reussi: false }, CATALOGUE)).page.suivant, null)
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-av')).page.suivant, null)
})
test('résultat : les autres spécialités sont ignorées', async () => {
  const { page } = await resultat(REUSSI, [ex('r-deb', 'reseau', 'debutant'), ex('s-int', 'securite', 'intermediaire'), ex('r-av', 'reseau', 'avance')])
  assert.equal(page.suivant.id, 'r-av')
  const seul = await resultat(REUSSI, [ex('r-deb', 'reseau', 'debutant'), ex('s-int', 'securite', 'intermediaire')])
  assert.equal(seul.page.suivant, null)
})
test('résultat : un niveau déjà validé n’est pas proposé, on passe au premier niveau au-dessus du plus haut validé', async () => {
  const radar = valide => ({ radar: [{ specialite: 'securite', valide: 4 }, { specialite: 'reseau', valide }] })
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-deb', radar(2))).page.suivant.id, 'r-av')
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-deb', radar(3))).page.suivant, null)
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-deb', radar(1))).page.suivant.id, 'r-int')
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-deb', { radar: [] })).page.suivant.id, 'r-int')
})
test('résultat : erreur réseau sur le tableau de bord, le niveau juste au-dessus reste proposé', async () => {
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-deb', new Error('offline'))).page.suivant.id, 'r-int')
  assert.equal((await resultat(REUSSI, CATALOGUE, 'r-deb', null)).page.suivant.id, 'r-int')
})
test('résultat : ouvrirSuivant navigue vers ../examens avec le niveau', async () => {
  const { page, visites, route } = await resultat(REUSSI, CATALOGUE)
  page.ouvrirSuivant(appui)
  assert.deepEqual(visites, [[['../examens'], { relativeTo: route, queryParams: { niveau: 'intermediaire' } }]])
})

// ---------- 3. Progression : prochains examens ----------
function progression() {
  const { ProgressionComponent } = charger('search/espace/progression.component.ts', {
    '../../shared/graphiques': {}, '@nativescript/core': {}, ...animations,
  })
  return new ProgressionComponent(langue, {}, {}, zone, {}, { navigate() {} }, {}, { on() {} })
}
test('progression : spécialités suivies (validé, visé ou spécialité du dossier) et niveau juste au-dessus', () => {
  const page = progression()
  const t = { specialite: 'cloud', radar: [
    { specialite: 'reseau', valide: 1, vise: 0 }, { specialite: 'securite', valide: 0, vise: 2 },
    { specialite: 'cloud', valide: 0, vise: 0 }, { specialite: 'dev', valide: 0, vise: 0 },
  ] }
  const catalogue = [...CATALOGUE, ex('d-deb', 'dev', 'debutant')]
  const p = page.calculerProchains(t, catalogue)
  assert.deepEqual(p.map(x => [x.specialite, x.examen.id, x.valide]), [['reseau', 'r-int', 1], ['securite', 's-deb', 0], ['cloud', 'c-int', 0]])
})
test('progression : rien au niveau le plus haut disponible ; sans tableau, liste vide', () => {
  const page = progression()
  assert.deepEqual(page.calculerProchains({ radar: [{ specialite: 'reseau', valide: 3, vise: 4 }] }, CATALOGUE), [])
  assert.deepEqual(page.calculerProchains(null, CATALOGUE), [])
})
test('progression : niveauDe convertit le rang, débutant par défaut', () => {
  const page = progression()
  assert.deepEqual([1, 2, 3, 4, 0, 9].map(r => page.niveauDe(r)), ['debutant', 'intermediaire', 'avance', 'expert', 'debutant', 'debutant'])
})

test('progression : rechargée au retour sur l’écran, une fois le premier chargement fini', async () => {
  const { ProgressionComponent } = charger('search/espace/progression.component.ts', {
    '../../shared/graphiques': { anneau: () => '', radar: () => '', courbe: () => '' }, '@nativescript/core': {}, ...animations,
  })
  let retour, appels = 0
  const cs = { rpc: async f => { if (f === 'progress_plan') appels++; return f === 'my_exam_history' ? [] : null } }
  const page = new ProgressionComponent(langue, cs, {}, zone, { examens: async () => [] }, { navigate() {} }, {}, { on: (e, fn) => { if (e === 'navigatedTo') retour = fn } })
  retour()
  assert.equal(appels, 0)
  await page.charger()
  retour()
  await new Promise(r => setImmediate(r))
  assert.equal(appels, 2)
})

// ---------- 3 bis. Examens : navigation annulée ----------
test('examens : navigation vers l’examen annulée, message clair et reprise possible', async () => {
  const { ExamensComponent } = charger('search/examens/examens.component.ts', {
    '@nativescript/core': { Dialogs: { confirm: async () => true } }, ...animations,
  })
  let ok = false
  const service = { demarrer: async () => 't1', messageErreur: () => ({ cle: 'compte.erreur.inconnue', date: '' }) }
  const page = new ExamensComponent(langue, {}, service, { navigate: async () => ok }, {}, zone, { on() {} })
  const l = { examen: { id: 'e', titre: { fr: 'E' } }, derniere: null }
  await page.ouvrir(appui, l)
  assert.equal(page.erreur, 'examen.erreur.navigation')
  assert.equal(page.action(l), 'examen.reprendre')
  ok = true
  await page.ouvrir(appui, l)
  assert.equal(page.erreur, '')
  // Vers un résultat existant (autre examen, sans reprise en mémoire), le message habituel est conservé.
  // La reprise de « e » est gardée jusqu’à ce que la liste du serveur renvoie la tentative.
  ok = false
  await page.ouvrir(appui, { examen: { id: 'e2', titre: { fr: 'E2' } }, derniere: { id: 't2', statut: 'corrigee' } })
  assert.equal(page.erreur, 'compte.erreur.inconnue')
})
test('langue : examen.erreur.navigation existe en français et en anglais', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/langue.service.ts'), 'utf8')
  assert.match(source, /'examen\.erreur\.navigation': \{ fr: 'L’examen n’a pas pu s’ouvrir\./)
  assert.match(source, /en: 'The exam could not open\./)
})

// ---------- 3 ter. Catégorie de la spécialité saisie dans Mon profil ----------
test('catégories : chaque intitulé FR et EN donne sa catégorie, cas existants conservés', () => {
  const { categorieDe, CATEGORIES } = charger('shared/categories.ts')
  const de = texte => categorieDe({ specialite: { fr: texte, en: texte } })
  const attendus = {
    reseau: ['Réseaux informatiques', 'Network Engineering'], securite: ['Cybersécurité', 'Cybersecurity'],
    support: ['Assistance informatique', 'IT Support'], systemes: ['Administration des systèmes', 'Systems Administration'],
    developpement: ['Développement logiciel', 'Software Development'], cloud: ['Informatique en nuage', 'Cloud Computing'],
    projets: ['Gestion de projets TI', 'IT Project Management'],
    videosurveillance: ['Vidéosurveillance et réseaux IP', 'Video Surveillance and IP Networks'], telephonie: ['Téléphonie IP', 'IP Telephony'],
  }
  for (const [cle, noms] of Object.entries(attendus)) for (const n of noms) assert.equal(de(n), cle, n)
  for (const c of CATEGORIES) assert.equal(categorieDe({ specialite: c.nom }), c.cle, c.nom.fr)
  // Profils existants (data.service) et saisies libres déjà reconnues
  const existants = [
    ['Administrateur réseau', 'Network administrator', 'reseau'], ['Analyste en cybersécurité', 'Cybersecurity analyst', 'securite'],
    ['Technicien support TI', 'IT support technician', 'support'], ['Administratrice systèmes Linux', 'Linux systems administrator', 'systemes'],
    ['Développeur mobile', 'Mobile developer', 'developpement'], ['Administratrice infonuagique', 'Cloud administrator', 'cloud'],
    ['Surveillance réseau', 'Network monitoring', 'reseau'], ['Installateur caméras', 'Camera installer', 'videosurveillance'],
    ['Technicien VoIP', 'VoIP technician', 'telephonie'], ['Chef de projet', 'Project manager', 'projets'], ['Comptable', 'Accountant', ''],
  ]
  for (const [fr, en, cle] of existants) assert.equal(categorieDe({ specialite: { fr, en } }), cle, fr)
  assert.equal(categorieDe({ categorie: 'cloud', specialite: { fr: 'Réseau', en: '' } }), 'cloud')
})

// ---------- 4. Nouveautés ----------
test('nouveautés : non vues jusqu’au marquage, puis de nouveau après une autre version', () => {
  const r = reglages()
  const v = charger('shared/version.ts', { '@nativescript/core': { ApplicationSettings: r } })
  assert.equal(v.VERSION_APP, v.NOUVEAUTES[0].version)
  assert.equal(v.nouveautesNonVues(), true)
  v.marquerNouveautesVues()
  assert.equal(r.valeurs['nouveautes.vue'], v.VERSION_APP)
  assert.equal(v.nouveautesNonVues(), false)
  r.valeurs['nouveautes.vue'] = '1.8.0'
  assert.equal(v.nouveautesNonVues(), true)
})

// ---------- 5. Notification « niveau suivant » ----------
function notifications(examensService) {
  const { NotificationsComponent } = charger('search/espace/notifications.component.ts', { ...animations, '../../shared/demandes-service': charger('shared/demandes-service.ts') })
  const visites = [], route = { id: 'notif' }
  const page = new NotificationsComponent(langue, {}, zone, examensService, { navigate: (...a) => visites.push(a) }, route)
  return { page, visites, route }
}
const notif = lien => ({ id: 1, type: 'niveau_suivant', titre: { fr: '' }, corps: { fr: '' }, date: '', lue: false, lien })
test('notification : le lien examens/<numéro> ouvre les examens au niveau de cet examen', async () => {
  const { page, visites, route } = notifications({ examens: async () => CATALOGUE })
  assert.equal(page.ouvrable(notif('examens/ST-EXA-r-int')), true)
  await page.ouvrir(notif('examens/ST-EXA-r-int'))
  assert.deepEqual(visites, [[['../examens'], { relativeTo: route, queryParams: { niveau: 'intermediaire' } }]])
})
test('notification : numéro inconnu ou réseau en panne, la liste s’ouvre sans filtre', async () => {
  const a = notifications({ examens: async () => CATALOGUE })
  await a.page.ouvrir(notif('examens/ST-EXA-absent'))
  const b = notifications({ examens: async () => { throw Error('offline') } })
  await b.page.ouvrir(notif('examens/ST-EXA-r-int'))
  assert.deepEqual(a.visites, [[['../examens'], { relativeTo: a.route }]])
  assert.deepEqual(b.visites, [[['../examens'], { relativeTo: b.route }]])
})
test('notification : sans lien ou lien étranger, rien ne s’ouvre', async () => {
  const { page, visites } = notifications({ examens: async () => assert.fail() })
  for (const lien of [undefined, 'tickets/ST-TIC-1', 'https://exemple.com/examens/x', 'examens2/x']) {
    assert.equal(page.ouvrable(notif(lien)), false)
    await page.ouvrir(notif(lien))
  }
  assert.deepEqual(visites, [])
})

// Demande de service (0058) : le lien '/espace/demandes/<uuid>' ouvre la demande
test('notification : le lien d’une demande de service ouvre cette demande', async () => {
  const { page, visites, route } = notifications({ examens: async () => CATALOGUE })
  const n = notif('/espace/demandes/1b4e28ba-2fa1-11d2-883f-0016d3cca427')
  assert.equal(page.ouvrable(n), true)
  await page.ouvrir(n)
  assert.deepEqual(visites, [[['../demande-service', '1b4e28ba-2fa1-11d2-883f-0016d3cca427'], { relativeTo: route }]])
})

// Équipe d'entreprise (0059) : '/espace/entreprise' ouvre l'équipe
test('notification : une invitation d’entreprise ouvre l’équipe', async () => {
  const { page, visites, route } = notifications({ examens: async () => CATALOGUE })
  const n = notif('/espace/entreprise')
  assert.equal(page.ouvrable(n), true)
  await page.ouvrir(n)
  assert.deepEqual(visites, [[['../equipe'], { relativeTo: route }]])
  assert.equal(page.ouvrable(notif('/espace/entreprise/autre')), false)
})
