import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { recipes } from './app/home/recipes.js'
import { scale, summary, format, clamp } from './app/home/home-view-model.js'

assert.deepEqual([0, 1, 2].map(i => recipes.filter(r => r.category === i).length), [12, 12, 6])
assert.equal(new Set(recipes.map(r => r.id)).size, 30)
const photos = new Set()
for (const r of recipes) {
  const bytes = readFileSync('app/photos/' + r.id + '.jpg')
  assert.equal(bytes.readUInt16BE(), 0xffd8)
  photos.add(bytes.toString('base64'))
  for (let n = 1; n <= 20; n++) {
    const items = scale(r, n)
    items.forEach(([id, unit, amount], i) => {
      const [key, u, base] = r.items[i]
      assert.deepEqual([id, unit], [key, u])
      assert.ok(amount > 0 && Math.abs(amount * r.base - n * base) < 1e-8)
    })
    for (const lang of [0, 1]) {
      assert.ok(r.name[lang] && r.steps[lang])
      assert.doesNotMatch(format(items, lang), /undefined|NaN/)
    }
  }
}
assert.equal(photos.size, 30)
const get = id => recipes.find(r => r.id === id)
assert.match(format(scale(get('crepes'), 6), 0), /^300 g de farine/)
const order = new Map([[get('brulee'), 3], [get('pistachio'), 2]])
assert.match(format(scale(get('brulee'), 3), 1), /^450 ml of whole milk/)
for (const n of [2, 1]) {
  order.set(get('pistachio'), n)
  const { items, totals } = summary(order)
  assert.deepEqual(totals, [0, 3 + n])
  assert.deepEqual(items.filter(([id]) => id === 'milk'), [['milk', 'ml', 150 * (3 + n)]])
}
order.set(get('hojicha'), 1)
order.set({ category: 0, base: 1, items: [['milk', 'g', 25]] }, 2)
const result = summary(order)
assert.deepEqual(result.totals, [2, 5])
assert.deepEqual(result.items.filter(([id]) => ['milk', 'oat'].includes(id)),
  [['milk', 'ml', 600], ['oat', 'ml', 150], ['milk', 'g', 50]])
assert.equal(clamp(0), 1)
assert.equal(clamp(21), 20)
console.log('600 combinations, photos, limits and order totals OK')