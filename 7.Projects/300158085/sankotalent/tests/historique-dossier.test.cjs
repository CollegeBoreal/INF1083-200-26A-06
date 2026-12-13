// Historique de mon dossier (section 44.1, migration 0045) : écran search/espace/historique.
// Même technique que niveaux-et-nouveautes : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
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
const TEXTES = {
  'opp.statut.envoyee': 'Envoyée', 'opp.statut.preselectionnee': 'Présélectionnée', 'histo.statut.soumise': 'Soumise', 'histo.statut.brouillon': 'Brouillon',
  'histo.statut.verification_admin': 'Vérification du dossier', 'histo.passage': '{de} → {vers}', 'histo.envoyee': 'Candidature envoyée',
  'histo.acteur.moi': 'Moi', 'histo.acteur.sankotalent': 'SankoTalent', 'histo.acteur.entreprise': 'L’entreprise',
  'histo.source.offre': 'Offre', 'histo.source.candidature': 'Candidature', 'compte.erreur.reseau': 'Erreur réseau',
}
const langue = (base = 'fr') => ({ base, t: k => TEXTES[k] || k })
const LIGNES = [
  { occurred_at: '2026-12-05T15:00:00Z', source: 'offre', reference: 'ST-POS-1', objet_fr: 'Technicien réseau', objet_en: 'Technicien réseau',
    from_status: 'envoyee', to_status: 'preselectionnee', acteur: 'entreprise', commentaire: null },
  { occurred_at: '2026-12-04T15:00:00Z', source: 'candidature', reference: 'ST-CAN-1', objet_fr: 'Réseaux', objet_en: 'Networking',
    from_status: 'soumise', to_status: 'verification_admin', acteur: 'sankotalent', commentaire: null },
  { occurred_at: '2026-12-03T15:00:00Z', source: 'candidature', reference: 'ST-CAN-1', objet_fr: 'Réseaux', objet_en: 'Networking',
    from_status: 'brouillon', to_status: 'soumise', acteur: 'moi', commentaire: 'Dossier complet' },
]
async function ecran(rpc, base) {
  const { HistoriqueComponent } = charger('search/espace/historique.component.ts', {
    '../../shared/animations': { apparaitre() {} },
  })
  const appels = []
  const cs = { rpc: async (f, p) => { appels.push(f); return rpc(f, p) } }
  const page = new HistoriqueComponent(langue(base), cs, zone)
  await page.ngOnInit()
  return { page, appels }
}

test('historique : appelle my_case_history et garde l’ordre du serveur (plus récent d’abord)', async () => {
  const { page, appels } = await ecran(async () => LIGNES)
  assert.deepEqual(appels, ['my_case_history'])
  assert.equal(page.chargement, false)
  assert.equal(page.erreur, '')
  assert.deepEqual(page.liste.map(e => e.to_status), ['preselectionnee', 'verification_admin', 'soumise'])
})

test('historique : libellés de statut, objet bilingue et acteur neutre, jamais d’identifiant de personne', async () => {
  const { page } = await ecran(async () => LIGNES)
  const [offre, decision, moi] = page.liste
  assert.equal(page.titre(offre), 'Envoyée → Présélectionnée')
  assert.equal(page.titre(decision), 'Soumise → Vérification du dossier')
  assert.equal(page.objet(decision), 'Candidature · Réseaux')
  assert.equal(page.acteur(decision), 'SankoTalent')
  assert.equal(page.acteur(offre), 'L’entreprise')
  assert.equal(page.acteur(moi), 'Moi')
  const { page: en } = await ecran(async () => LIGNES, 'en')
  assert.equal(en.objet(en.liste[1]), 'Candidature · Networking')
  for (const e of page.liste) assert.ok(!('changed_by' in e))
})

test('historique : sans réseau, message d’erreur et liste vide ; réponse inattendue = liste vide', async () => {
  const { page } = await ecran(async () => { throw new Error('hors ligne') })
  assert.equal(page.erreur, 'Erreur réseau')
  assert.deepEqual(page.liste, [])
  assert.equal(page.chargement, false)
  const { page: vide } = await ecran(async () => null)
  assert.deepEqual(vide.liste, [])
  assert.equal(vide.erreur, '')
})
