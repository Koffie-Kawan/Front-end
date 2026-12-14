export const money = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(Number(value) || 0)

export const shortDate = (value) => value
  ? new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`))
  : '—'

export const today = () => new Date().toISOString().slice(0, 10)
export const readStorage = (key, initial) => {
  const saved = localStorage.getItem(key)
  return saved === null ? initial : JSON.parse(saved)
}

export function nextId(items, prefix, width = 3) {
  const sequenceKey = `kk_sequence_${prefix}`
  const max = items.filter((item) => String(item.id).startsWith(prefix)).reduce((largest, item) => {
    const match = String(item.id).match(/(\d+)$/)
    return match ? Math.max(largest, Number(match[1])) : largest
  }, 0)
  const next = Math.max(max, Number(localStorage.getItem(sequenceKey)) || 0) + 1
  localStorage.setItem(sequenceKey, String(next))
  return `${prefix}${String(next).padStart(width, '0')}`
}

export function aggregateSales(transactions) {
  const result = new Map()
  transactions.forEach((transaction) => transaction.items.forEach((item) => {
    const current = result.get(item.menuId) || { name: item.menuName, quantity: 0, sales: 0 }
    current.quantity += Number(item.quantity)
    current.sales += Number(item.total)
    result.set(item.menuId, current)
  }))
  return [...result.values()].sort((a, b) => b.quantity - a.quantity)
}

export function getRecipeNeeds(items, recipes) {
  const needs = new Map()
  items.forEach((orderItem) => recipes
    .filter((recipe) => recipe.menuId === orderItem.menuId)
    .forEach((recipe) => needs.set(recipe.ingredientId,
      (needs.get(recipe.ingredientId) || 0) + Number(recipe.quantity) * Number(orderItem.quantity))))
  return needs
}

export function projectRecipeNeeds(transactions, recipes, horizonDays = 30) {
  const activeDays = new Set(transactions.filter((transaction) => transaction.items?.length).map((transaction) => transaction.date)).size
  if (!activeDays) return new Map()
  const historical = getRecipeNeeds(transactions.flatMap((transaction) => transaction.items), recipes)
  return new Map([...historical.entries()].map(([id, quantity]) => [id, Number((quantity / activeDays * horizonDays).toFixed(1))]))
}
