// Entrée « Missions » unique (section 23) : Mon espace commence par un groupe « Missions »
// qui réunit le travail, les opportunités, les offres et demandes ; chaque entrée n'apparaît qu'une fois.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const src = fs.readFileSync(path.join(__dirname, '../src/app/search/search.component.ts'), 'utf8')

test('groupe Missions en tête, avec les six entrées du travail', () => {
  const bloc = src.match(/tousLesGroupes = \[\s*\{\s*titre: 'espace\.groupe\.missions',\s*entrees: \[([\s\S]*?)\],/)
  assert.ok(bloc, 'groupe Missions absent ou pas en tête')
  const routes = [...bloc[1].matchAll(/route: '([^']+)'/g)].map((m) => m[1])
  assert.deepEqual(routes, ['mon-travail', 'opportunites', 'demandes-service', 'offres-entreprise', 'demandes', 'equipe'])
})

test('aucune entrée en double dans Mon espace', () => {
  const tout = src.match(/tousLesGroupes = \[([\s\S]*?)\n  \]\n/)[1]
  const routes = [...tout.matchAll(/route: '([^']+)'/g)].map((m) => m[1])
  assert.equal(new Set(routes).size, routes.length)
  assert.ok(fs.readFileSync(path.join(__dirname, '../src/app/shared/langue.service.ts'), 'utf8').includes("'espace.groupe.missions'"))
})
