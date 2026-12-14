import test from 'node:test'
import assert from 'node:assert/strict'
import { initialIngredients, initialMenus, initialRecipes, initialTransactions, usageSummary } from './initialData.js'
import { aggregateSales, getRecipeNeeds, projectRecipeNeeds } from '../utils/format.js'

test('all Excel source rows load with valid menu and ingredient references', () => {
  assert.equal(initialMenus.length, 26)
  assert.equal(initialIngredients.length, 21)
  assert.equal(initialRecipes.length, 112)
  assert.equal(initialTransactions.length, 50)
  assert.equal(usageSummary.length, 17)
  assert.ok(initialMenus.every((menu) => menu.id && menu.name && menu.price > 0))
  assert.ok(initialRecipes.every((recipe) => initialMenus.some((menu) => menu.id === recipe.menuId)
    && initialIngredients.some((ingredient) => ingredient.id === recipe.ingredientId)))
  assert.ok(initialIngredients.every((ingredient) => ingredient.stock === null && ingredient.minimum === null))
})

test('source transaction totals and best seller match source sales data', () => {
  assert.equal(initialTransactions.reduce((sum, tx) => sum + tx.total, 0), 1726000)
  assert.deepEqual(initialTransactions.slice(0, 3).map((tx) => tx.id), [
    'TRX-260904-001', 'TRX-260905-002', 'TRX-260906-003',
  ])
  assert.equal(aggregateSales(initialTransactions)[0].name, 'Chococinno')
  assert.equal(aggregateSales(initialTransactions)[0].quantity, 12)
})

test('recipe needs add per-serving quantities across ordered portions', () => {
  const needs = getRecipeNeeds([{ menuId: 'MNU-002', quantity: 2 }], initialRecipes)
  assert.deepEqual(Object.fromEntries(needs), {
    'BHN-001': 36, 'BHN-002': 200, 'BHN-004': 50, 'BHN-020': 240, 'BHN-021': 2,
  })

  test('30-active-day stock projection scales recipe usage from distinct sales days', () => {
    const projection = projectRecipeNeeds(initialTransactions, initialRecipes)
    const coffee = projection.get('BHN-001')
    const activeDays = new Set(initialTransactions.map((transaction) => transaction.date)).size
    assert.equal(coffee, Number((900 / activeDays * 30).toFixed(1)))
  })
})
