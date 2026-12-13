// Angular 22 : composants OnPush et absence de zone par défaut. Cette app met à jour ses écrans après
// chaque chargement (zone.run) : elle a besoin de la zone NativeScript et de composants « Eager ».
// Sans cela, un écran qui charge ses données reste sur l'indicateur de chargement (12 décembre 2026).
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')

const racine = path.join(__dirname, '../src')
function fichiers(dossier) {
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? fichiers(path.join(dossier, e.name)) : e.name.endsWith('.ts') ? [path.join(dossier, e.name)] : [])
}

test('le démarrage fournit la zone NativeScript à Angular', () => {
  const main = fs.readFileSync(path.join(racine, 'main.ts'), 'utf8')
  assert.match(main, /applicationProviders:\s*\[\s*provideNativeScriptNgZone\(\)\s*\]/)
})

test('chaque composant déclare la détection « Eager » (sinon OnPush par défaut en Angular 22)', () => {
  const manquants = []
  let total = 0
  for (const f of fichiers(path.join(racine, 'app'))) {
    const s = fs.readFileSync(f, 'utf8')
    const blocs = s.match(/@Component\(\{[\s\S]*?\n\}\)/g) || []
    for (const b of blocs) {
      total++
      if (!/changeDetection:\s*ChangeDetectionStrategy\.Eager/.test(b)) manquants.push(path.relative(racine, f))
    }
  }
  assert.ok(total > 40, 'composants trouvés : ' + total)
  assert.deepEqual(manquants, [])
})
