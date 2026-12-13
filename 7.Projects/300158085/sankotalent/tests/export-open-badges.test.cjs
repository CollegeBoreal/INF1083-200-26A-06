// Export Open Badges 3.0 non signé (migration 0047) : écran search/espace/badges.
// Même technique que historique-dossier : TypeScript transpilé, seules les dépendances natives et réseau sont simulées.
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
const langue = (base = 'fr') => ({ base, t: k => k })
const BADGE = { cle: 'missions_1', nom: { fr: 'Première mission', en: 'First mission' }, famille: 'mission',
  date: '2026-12-05T10:00:00Z', jeton: 'abc123', numero: 'ST-BDG-2026-000001-1' }
function ecran(rpc, base) {
  const presse = []
  const alertes = []
  const { BadgesComponent } = charger('search/espace/badges.component.ts', {
    '@nativescript/core': { Utils: { copyToClipboard: t => presse.push(t) }, Dialogs: { alert: async o => { alertes.push(o) } } },
    '../../shared/animations': { apparaitre() {}, pulser() {}, zoomer() {} },
  })
  const appels = []
  const cs = { rpc: async (f, p) => { appels.push([f, p]); return rpc(f, p) } }
  return { page: new BadgesComponent(langue(base), {}, zone, cs), presse, alertes, appels }
}

test('Exporter appelle my_badge_ob3 avec le numéro et la langue, copie le JSON et dit « non signé »', async () => {
  const json = { '@context': ['https://www.w3.org/ns/credentials/v2'], type: ['VerifiableCredential', 'OpenBadgeCredential'] }
  const { page, presse, alertes, appels } = ecran(async () => json, 'en')
  const texte = await page.exporter(null, BADGE)
  assert.deepEqual(appels, [['my_badge_ob3', { p_public_id: 'ST-BDG-2026-000001-1', p_langue: 'en' }]])
  assert.equal(presse.length, 1)
  assert.deepEqual(JSON.parse(presse[0]), json)
  assert.equal(texte, presse[0])
  assert.equal(alertes[0].title, 'badges.ob3.copie')
  assert.equal(alertes[0].message, 'badges.ob3.nonsigne')
})

test('Refus du serveur (badge d’un autre) : rien n’est copié, message d’erreur', async () => {
  const { page, presse, alertes } = ecran(async () => { throw new Error('Badge introuvable') }, 'fr')
  const texte = await page.exporter(null, BADGE)
  assert.equal(texte, null)
  assert.equal(presse.length, 0)
  assert.equal(alertes[0].title, 'compte.erreur.reseau')
})
