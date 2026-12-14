import { useMemo, useState } from 'react'
import { Edit2, Plus, Trash2 } from 'lucide-react'
import { useData } from '../hooks/DataContext'
import { DataTable, FormField, Modal, SearchBox, StatusBadge } from '../components/UI'

const empty = { menuId: '', ingredientId: '', quantity: '' }
export default function Recipes() {
  const { recipes, menus, ingredients, addRecipe, updateRecipe, deleteRecipe } = useData()
  const [query, setQuery] = useState('')
  const [menuFilter, setMenuFilter] = useState('Semua menu')
  const [modal, setModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const rows = useMemo(() => recipes.filter((item) => (menuFilter === 'Semua menu' || item.menuId === menuFilter)
    && `${item.id} ${item.menuName} ${item.ingredientName} ${item.ingredientId}`.toLowerCase().includes(query.toLowerCase())), [recipes, menuFilter, query])
  const openNew = () => { setEditId(null); setForm(empty); setError(''); setModal(true) }
  const openEdit = (row) => { setEditId(row.id); setForm({ menuId: row.menuId, ingredientId: row.ingredientId, quantity: row.quantity }); setError(''); setModal(true) }
  const submit = (event) => {
    event.preventDefault()
    const menu = menus.find((item) => item.id === form.menuId)
    const ingredient = ingredients.find((item) => item.id === form.ingredientId)
    if (!menu || !ingredient || !Number.isFinite(Number(form.quantity)) || Number(form.quantity) <= 0) return setError('Pilih menu dan bahan baku yang valid, lalu isi takaran lebih dari 0.')
    const value = { menuId: menu.id, menuName: menu.name, ingredientId: ingredient.id, ingredientName: ingredient.name, quantity: Number(form.quantity), unit: ingredient.recipeUnit }
    if (editId) updateRecipe(editId, value)
    else addRecipe(value)
    setModal(false)
  }
  const remove = (row) => window.confirm(`Hapus takaran ${row.ingredientName} dari resep ${row.menuName}?`) && deleteRecipe(row.id)
  const columns = [
    { key: 'id', label: 'ID Resep', render: (row) => <span className="id-text">{row.id}</span> },
    { key: 'menuId', label: 'ID Menu', render: (row) => <span className="id-text">{row.menuId}</span> },
    { key: 'menuName', label: 'Nama menu', render: (row) => <strong>{row.menuName}</strong> },
    { key: 'ingredientId', label: 'ID Bahan', render: (row) => <span className="id-text">{row.ingredientId}</span> },
    { key: 'ingredientName', label: 'Bahan baku' },
    { key: 'quantity', label: 'Takaran / porsi', render: (row) => <span className="recipe-quantity"><strong>{row.quantity}</strong> <StatusBadge>{row.unit}</StatusBadge></span> },
    { key: 'actions', label: '', render: (row) => <div className="row-actions"><button className="icon-button" title="Edit" onClick={() => openEdit(row)}><Edit2 size={16} /></button><button className="icon-button danger-icon" title="Hapus" onClick={() => remove(row)}><Trash2 size={16} /></button></div> },
  ]
  return <>
    <section className="panel data-panel"><div className="table-toolbar table-toolbar-action"><SearchBox value={query} onChange={setQuery} placeholder="Cari resep, menu, atau bahan..." /><select className="select-control" value={menuFilter} onChange={(e) => setMenuFilter(e.target.value)}><option>Semua menu</option>{menus.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select><span className="result-count">{rows.length} resep</span><div className="toolbar-action"><button className="button button-primary" onClick={openNew}><Plus size={17} /> Tambah takaran</button></div></div><DataTable columns={columns} rows={rows} /></section>
    {modal && <Modal title={editId ? 'Edit takaran resep' : 'Tambah takaran resep'} onClose={() => setModal(false)}><form className="modal-form" onSubmit={submit}>
      <FormField label="Menu" required><select value={form.menuId} onChange={(e) => setForm({ ...form, menuId: e.target.value })}><option value="">Pilih menu</option>{menus.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.name}</option>)}</select></FormField>
      <FormField label="Bahan baku" required><select value={form.ingredientId} onChange={(e) => setForm({ ...form, ingredientId: e.target.value })}><option value="">Pilih bahan baku</option>{ingredients.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.name} ({item.recipeUnit})</option>)}</select></FormField>
      <FormField label={`Takaran per porsi${form.ingredientId ? ` (${ingredients.find((item) => item.id === form.ingredientId)?.recipeUnit})` : ''}`} required><input type="number" step="any" min="0.01" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></FormField>
      {error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(false)}>Batal</button><button className="button button-primary">Simpan resep</button></div>
    </form></Modal>}
  </>
}
