import { createContext, useContext, useMemo, useRef, useState } from 'react'
import { initialIngredients, initialMenus, initialRecipes, initialTransactions } from '../data/initialData'
import { nextId, readStorage } from '../utils/format'

const DataContext = createContext(null)
const KEYS = {
  menus: 'kk_menus', ingredients: 'kk_ingredients', recipes: 'kk_recipes',
  transactions: 'kk_transactions', movements: 'kk_movements', aiHistory: 'kk_ai_history',
}
const demos = {
  menus: initialMenus, ingredients: initialIngredients, recipes: initialRecipes,
  transactions: initialTransactions, movements: [], aiHistory: [],
}
const loadInitialData = () => Object.fromEntries(Object.entries(KEYS).map(([name, key]) => {
  const saved = localStorage.getItem(key)
  if (saved !== null) return [name, JSON.parse(saved)]
  localStorage.setItem(key, JSON.stringify(demos[name]))
  return [name, demos[name]]
}))
const users = {
  owner: { email: 'owner@koffiekawan.com', password: 'owner123', name: 'Pemilik', role: 'owner' },
  cashier: { email: 'kasir@koffiekawan.com', password: 'kasir123', name: 'Kasir', role: 'cashier' },
}

export function DataProvider({ children }) {
  const [data, setData] = useState(loadInitialData)
  const dataRef = useRef(data)
  const [user, setUser] = useState(() => readStorage('kk_session', null))

  const update = (name, valueOrUpdater) => {
    const source = dataRef.current[name]
    const value = typeof valueOrUpdater === 'function' ? valueOrUpdater(source) : valueOrUpdater
    localStorage.setItem(KEYS[name], JSON.stringify(value))
    dataRef.current = { ...dataRef.current, [name]: value }
    setData(dataRef.current)
  }

  const login = (username, password) => {
    const identifier = username.trim().toLowerCase()
    const matched = Object.values(users).find((candidate) => (
      (candidate.email === identifier || candidate.email.split('@')[0] === identifier)
      && candidate.password === password
    ))
    if (!matched) return false
    const session = { name: matched.name, email: matched.email, role: matched.role }
    localStorage.setItem('kk_session', JSON.stringify(session))
    setUser(session)
    return true
  }
  const logout = () => {
    localStorage.removeItem('kk_session')
    setUser(null)
  }
  const reset = () => {
    Object.entries(KEYS).forEach(([name, key]) => localStorage.setItem(key, JSON.stringify(demos[name])))
    Object.keys(localStorage).filter((key) => key.startsWith('kk_sequence_')).forEach((key) => localStorage.removeItem(key))
    dataRef.current = Object.fromEntries(Object.entries(demos))
    setData(dataRef.current)
  }
  const createMenu = (item) => {
    const id = nextId(dataRef.current.menus, 'MNU-')
    update('menus', (items) => [...items, { ...item, id, active: true }])
  }
  const updateMenu = (id, item) => update('menus', (items) => items.map((entry) => entry.id === id ? { ...entry, ...item } : entry))
  const deleteMenu = (id) => update('menus', (items) => items.filter((item) => item.id !== id))
  const createIngredient = (item) => {
    const id = nextId(dataRef.current.ingredients, 'BB')
    update('ingredients', (items) => [...items, { ...item, id, stock: null, minimum: null }])
  }
  const updateIngredient = (id, item) => update('ingredients', (items) => items.map((entry) => entry.id === id ? { ...entry, ...item } : entry))
  const deleteIngredient = (id) => update('ingredients', (items) => items.filter((item) => item.id !== id))
  const addRecipe = (item) => {
    const id = nextId(dataRef.current.recipes, 'RSP-')
    update('recipes', (items) => [...items, { ...item, id }])
  }
  const updateRecipe = (id, item) => update('recipes', (items) => items.map((entry) => entry.id === id ? { ...entry, ...item } : entry))
  const deleteRecipe = (id) => update('recipes', (items) => items.filter((item) => item.id !== id))
  const value = useMemo(() => ({
    ...data, user, login, logout, reset, update, createMenu, updateMenu, deleteMenu,
    createIngredient, updateIngredient, deleteIngredient, addRecipe, updateRecipe, deleteRecipe,
  }), [data, user])
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used within DataProvider')
  return context
}
