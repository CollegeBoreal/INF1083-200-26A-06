export const recipes = [
  {
    id: 'crepes', name: 'Crêpes', base: 2,
    ingredients: [[100, 'g de farine'], [200, 'ml de lait'], [1, 'œuf', 'œufs'], [10, 'g de beurre']],
    steps: ['Mélanger la farine et les œufs. Verser le lait peu à peu.', 'Ajouter le beurre fondu et laisser reposer 20 min.', 'Verser une louche dans une poêle chaude. Dorer des deux côtés.']
  },
  {
    id: 'gaufres', name: 'Gaufres', base: 4,
    ingredients: [[250, 'g de farine'], [10, 'g de levure chimique'], [30, 'g de sucre'], [2, 'œuf', 'œufs'], [300, 'ml de lait'], [80, 'g de beurre']],
    steps: ['Mélanger farine, levure et sucre.', 'Incorporer les œufs, le lait puis le beurre fondu.', 'Cuire dans un gaufrier préchauffé jusqu’à coloration dorée.']
  },
  {
    id: 'tiramisu', name: 'Tiramisu au café sans alcool', base: 4,
    ingredients: [[250, 'g de mascarpone'], [200, 'ml de crème entière'], [40, 'g de sucre'], [12, 'biscuit à la cuillère', 'biscuits à la cuillère'], [150, 'ml de café froid'], [10, 'g de cacao']],
    steps: ['Fouetter la crème froide avec le sucre et incorporer le mascarpone.', 'Tremper brièvement les biscuits dans le café. Alterner biscuits et crème.', 'Réfrigérer 4 h. Saupoudrer de cacao avant de servir.']
  }
]

export function ingredients(recipe, count) {
  return recipe.ingredients.map(([amount, unit, plural]) => {
    const value = amount * count / recipe.base
    const fraction = ['', '¼', '½', '¾'][(value % 1) * 4]
    const quantity = [Math.floor(value), fraction].filter(Boolean).join(' ')
    return quantity + ' ' + (plural && value > 1 ? plural : unit)
  }).join('\n')
}