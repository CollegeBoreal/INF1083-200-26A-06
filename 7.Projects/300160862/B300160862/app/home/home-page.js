import { ApplicationSettings } from '@nativescript/core'
import { recipes, ingredients } from './home-view-model'

let page
let recipe = recipes[0]
let count = recipe.base
const view = id => page.getViewById(id)
const saved = item => ApplicationSettings.getBoolean(item.id, false)
const index = args => Number(args.object.id.slice(1))

export function load(args) {
  page = args.object
  render()
}

function render() {
  recipes.forEach((item, i) => {
    view('r' + i).text = view('f' + i).text = item.name
    view('r' + i).className = item === recipe ? 'active' : ''
    view('fav' + i).visibility = saved(item) ? 'visible' : 'collapse'
  })
  view('empty').visibility = recipes.some(saved) ? 'collapse' : 'visible'
  view('name').text = view('current').text = recipe.name
  view('star').text = saved(recipe) ? '★  Retirer des favoris' : '☆  Ajouter aux favoris'
  view('base').text = 'INGRÉDIENTS  ·  ' + recipe.base + ' PORTIONS'
  view('list').text = ingredients(recipe, recipe.base)
  view('steps').text = recipe.steps.map((step, i) => (i + 1) + '.  ' + step).join('\n\n')
  updateCount()
}

function updateCount() {
  view('minus').isEnabled = count > 1
  view('plus').isEnabled = count < 20
  view('count').text = count + (count === 1 ? ' portion' : ' portions')
  view('scaled').text = ingredients(recipe, count)
}

export function select(args) {
  recipe = recipes[index(args)]
  count = recipe.base
  render()
}

export function openRecipe(args) {
  select(args)
  view('tabs').selectedIndex = 0
}

export function change(args) {
  count = Math.max(1, Math.min(20, count + (args.object.id === 'plus' ? 1 : -1)))
  updateCount()
}

export function toggle() {
  ApplicationSettings.setBoolean(recipe.id, !saved(recipe))
  render()
}

export function remove(args) {
  ApplicationSettings.remove(recipes[index(args)].id)
  render()
}