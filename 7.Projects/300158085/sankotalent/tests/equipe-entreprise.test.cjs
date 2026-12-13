// Équipe d'une entreprise (0059, 0061) : invitation, actions sur les membres, places restantes.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')
const source = fs.readFileSync(path.join(__dirname, '../src/app/shared/equipe.ts'), 'utf8')
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const E = {}
Function('require', 'exports', code)(() => ({}), E)

test('invitation : courriel mis en minuscules, fonction facultative', () => {
  assert.deepEqual(E.validerInvitation('  Jean.Kabila@Exemple.CD ', '  Responsable   réseau '), { p_email: 'jean.kabila@exemple.cd', p_fonction: 'Responsable réseau' })
  assert.equal(E.validerInvitation('a@b.cd', '').p_fonction, null)
  for (const c of ['', 'pas-un-courriel', 'a@b', 'a b@c.cd', 'x'.repeat(250) + '@b.cd']) assert.throws(() => E.validerInvitation(c, ''), /courrielInvalide/, c)
  assert.throws(() => E.validerInvitation('a@b.cd', 'x'.repeat(81)), /fonctionLongue/)
})

test('membres : le propriétaire retire les autres, chacun peut partir, un propriétaire reste', () => {
  assert.equal(E.actionMembre({ proprietaire: false, moi: false }, true), 'retirer')
  assert.equal(E.actionMembre({ proprietaire: false, moi: false }, false), null)
  assert.equal(E.actionMembre({ proprietaire: false, moi: true }, false), 'quitter')
  assert.equal(E.actionMembre({ proprietaire: true, moi: true }, true), null)
  assert.equal(E.actionMembre({ proprietaire: true, moi: false }, true), null)
})

test('places restantes et jours avant expiration', () => {
  assert.equal(E.placesRestantes(5, 3, 20), 12)
  assert.equal(E.placesRestantes(18, 4, 20), 0)
  const maintenant = new Date('2026-12-12T12:00:00Z')
  assert.equal(E.joursRestants('2026-12-26T12:00:00Z', maintenant), 14)
  assert.equal(E.joursRestants('2026-12-12T13:00:00Z', maintenant), 1)
  assert.equal(E.joursRestants('2026-12-01T00:00:00Z', maintenant), 0)
})
