import { ApplicationSettings as settings, Button, Image, GridLayout, Label } from '@nativescript/core'
import { recipes } from './recipes.js'
import { clamp, scale, summary, format } from './home-view-model.js'

let lang = settings.getBoolean('english', false) ? 1 : 0
let current = recipes.find(r => r.id === 'crepes')
let count = current.base
let category = 0
let detail = false
let page
const order = new Map()
const t = (fr, en) => lang ? en : fr
const view = id => page.getViewById(id)
const saved = r => settings.getBoolean(r.id, false)
const units = (n, drink) => n + ' ' + (drink ? t('verre', n === 1 ? 'glass' : 'glasses') : t('portion', 'serving')) +
  (n !== 1 && !(drink && lang) ? 's' : '')

function panel(i) {
  const box = view('panel' + i)
  box.removeChildren()
  return box
}

function label(parent, text, style = 'section') {
  const item = new Label()
  item.textWrap = true
  item.text = text
  item.className = style
  parent.addChild(item)
  return item
}

function button(parent, text, action, style = '', col = 0) {
  const item = new Button()
  item.text = text
  item.textWrap = true
  item.className = style
  item.on('tap', action)
  GridLayout.setColumn(item, col)
  parent.addChild(item)
  return item
}

function grid(parent, columns) {
  const row = new GridLayout()
  row.columns = columns
  parent.addChild(row)
  return row
}

function photo(parent, r, size) {
  const image = new Image()
  image.src = '~/photos/' + r.id + '.jpg'
  image.stretch = 'aspectFill'
  image.height = image.width = size
  image.borderRadius = 14
  image.accessible = true
  image.accessibilityLabel = t('Photo : ', 'Photo of ') + r.name[lang]
  parent.addChild(image)
}

function select(r) {
  if (current !== r) count = r.base
  current = r
  category = r.category
  detail = true
  menu()
  portions()
  view('tabs').selectedIndex = 0
  for (const i of [0, 1]) view('scroll' + i).scrollToVerticalOffset(0, false)
}

function entry(box, r, favorite = false) {
  const row = grid(box, favorite ? '64,*,88' : '64,*')
  photo(row, r, 58)
  button(row, r.name[lang], () => select(r), r === current ? 'active' : '', 1)
  if (favorite) button(row, t('Retirer', 'Remove'), () => toggle(r), 'primary', 2)
}

function toggle(r) {
  settings.setBoolean(r.id, !saved(r))
  favorites()
  if (detail && current === r) menu()
}

function menu() {
  const box = panel(0)
  if (!detail) {
    const filters = grid(box, '*,*,*')
    const titles = [t('Desserts', 'Desserts'), t('Boissons', 'Drinks'), t('Plats salés', 'Savory')]
    titles.forEach((title, i) => {
      button(filters, title, () => { category = i; menu() }, category === i ? 'active' : '', i).fontSize = 14
    })
    const list = recipes.filter(r => r.category === category)
    label(box, titles[category] + ' · ' + list.length)
    list.forEach(r => entry(box, r))
    return
  }
  button(box, t('‹ Menu', '‹ Menu'), () => { detail = false; menu() })
  label(box, current.name[lang], 'title')
  photo(box, current, 230)
  button(box, saved(current) ? t('★ Retirer des favoris', '★ Remove from favorites') :
    t('☆ Ajouter aux favoris', '☆ Add to favorites'), () => toggle(current), 'primary')
  label(box, t('Ingrédients', 'Ingredients') + ' · ' + units(current.base, category === 1))
  label(box, format(current.items, lang), 'card')
  label(box, t('Préparation', 'Directions'))
  label(box, current.steps[lang].split('. ').map((s, i) => (i + 1) + '. ' + s).join('\n'), 'card')
}

function favorites() {
  const box = panel(2)
  label(box, t('Mes favoris', 'My favorites'), 'title')
  const list = recipes.filter(saved)
  if (!list.length) label(box, t('Ajoutez un favori depuis une fiche recette.', 'Add a favorite from a recipe page.'), 'card')
  list.forEach(r => entry(box, r, true))
}

function counter(box, recipe, n, update) {
  const row = grid(box, '62,*,62')
  const value = label(row, units(n, recipe.category === 1), '')
  value.textAlignment = 'center'
  value.verticalAlignment = 'middle'
  GridLayout.setColumn(value, 1)
  button(row, '−', () => update(clamp(n - 1)), 'primary').isEnabled = n > 1
  button(row, '+', () => update(clamp(n + 1)), 'primary', 2).isEnabled = n < 20
}

function portions() {
  const box = panel(1)
  label(box, current.name[lang], 'title')
  counter(box, current, count, n => { count = n; portions() })
  label(box, format(scale(current, count), lang), 'card')
  label(box, t('Préparer ma commande', 'Prepare my order'), 'title')
  button(box, order.has(current) ? t('Actualiser la ligne', 'Update item') : t('Ajouter à la commande', 'Add to order'),
    () => { order.set(current, count); portions() }, 'primary')
  const { totals, items } = summary(order)
  label(box, units(totals[1], true) + ' · ' + units(totals[0], false))
  for (const [recipe, n] of order) {
    label(box, recipe.name[lang])
    counter(box, recipe, n, next => { order.set(recipe, next); portions() })
    button(box, t('Retirer', 'Remove'), () => { order.delete(recipe); portions() })
  }
  if (items.length) {
    label(box, t('Liste de préparation', 'Prep list'))
    label(box, format(items, lang), 'card')
  }
}

function render() {
  const titles = lang ? ['Recipes', 'Servings', 'Favorites'] : ['Recettes', 'Portions', 'Favoris']
  view('tabs').items.forEach((item, i) => { item.title = titles[i] })
  view('fr').className = lang ? '' : 'primary'
  view('en').className = lang ? 'primary' : ''
  menu()
  portions()
  favorites()
}

export function language(args) {
  lang = Number(args.object.id === 'en')
  settings.setBoolean('english', Boolean(lang))
  render()
}

export function load(args) {
  page = args.object
  render()
}