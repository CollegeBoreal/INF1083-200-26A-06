import { labels } from './recipes.js'

export const clamp = n => Math.min(20, Math.max(1, n))

export function scale(recipe, count) {
  return recipe.items.map(([id, unit, amount]) => [id, unit, amount * count / recipe.base])
}

export function summary(order) {
  const grouped = new Map()
  const totals = [0, 0]
  for (const [recipe, count] of order) {
    totals[Number(recipe.category === 1)] += count
    for (const [id, unit, amount] of scale(recipe, count)) {
      const key = id + ':' + unit
      const previous = grouped.get(key)
      grouped.set(key, [id, unit, amount + (previous ? previous[2] : 0)])
    }
  }
  return { totals, items: Array.from(grouped.values()) }
}

export function format(items, lang) {
  return items.map(([id, unit, amount]) => {
    const number = String(Number(amount.toFixed(4)))
    return (lang ? number : number.replace('.', ',')) + ' ' + unit +
      (lang ? ' of ' : ' ') + labels[id][lang]
  }).join('\n')
}