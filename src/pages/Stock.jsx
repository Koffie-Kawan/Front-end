import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Edit2, Plus, Settings2, Trash2 } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useData } from '../hooks/DataContext'
import { money, nextId, today } from '../utils/format'
import { usageSummary } from '../data/initialData'
import { DataTable, FormField, Modal, SearchBox, StatusBadge } from '../components/UI'
import Recipes from './Recipes'

const blank = { name: '', category: '', unit: '', recipeUnit: '', contents: '', buyPrice: '' }
const tabs = [
  { id: 'stock', label: 'Stok Bahan' },
  { id: 'recipes', label: 'Resep' },
  { id: 'history', label: 'Riwayat Stok' },
  { id: 'usage', label: 'Rekap Pemakaian' },
]
export default function Stock() {
  const { ingredients, createIngredient, updateIngredient, deleteIngredient, update, recipes, movements } = useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua kategori')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState('')
  const [minimum, setMinimum] = useState('')
  const [reason, setReason] = useState('')
  const [selected, setSelected] = useState(null)
  const requestedTab = searchParams.get('tab')
  const activeTab = tabs.some((tab) => tab.id === requestedTab) ? requestedTab : 'stock'
  const selectTab = (tab) => setSearchParams(tab === 'stock' ? {} : { tab }, { replace: true })
  const categories = [...new Set(ingredients.map((item) => item.category))]
  const rows = useMemo(() => ingredients.filter((item) => (category === 'Semua kategori' || item.category === category)
    && `${item.id} ${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [ingredients, category, query])
  const openNew = () => { setModal('new'); setForm(blank); setError('') }
  const openEdit = (item) => { setSelected(item); setForm({ ...item }); setModal('edit'); setError('') }
  const openStock = (item, type) => { setSelected(item); setQuantity(''); setReason(''); setMinimum(item.minimum ?? ''); setModal(type); setError('') }
  const submitIngredient = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.category.trim() || !form.unit.trim() || !form.recipeUnit.trim()
      || Number(form.contents) <= 0 || Number(form.buyPrice) < 0) return setError('Lengkapi semua data bahan baku dengan nilai yang valid.')
    const value = { ...form, contents: Number(form.contents), buyPrice: Number(form.buyPrice) }
    if (modal === 'new') createIngredient(value)
    else {
      updateIngredient(selected.id, value)
      update('recipes', (rows) => rows.map((recipe) => recipe.ingredientId === selected.id ? { ...recipe, ingredientName: value.name, unit: value.recipeUnit } : recipe))
    }
    setModal(null)
  }
  const submitStock = (event) => {
    event.preventDefault()
    const amount = Number(quantity)
    if (!Number.isFinite(amount) || amount < 0 || (modal !== 'initial' && amount === 0)) return setError(modal === 'initial' ? 'Saldo awal tidak boleh negatif.' : 'Jumlah harus lebih besar dari 0.')
    if (modal === 'initial' && (!Number.isFinite(Number(minimum)) || Number(minimum) < 0)) return setError('Masukkan batas minimum yang valid.')
    if (modal === 'in' && selected.stock === null) return setError('Saldo stok belum diatur. Input stok awal terlebih dahulu.')
    if (modal === 'out' && (selected.stock === null || selected.stock < amount)) return setError(selected.stock === null ? 'Saldo stok belum diatur. Input stok awal terlebih dahulu.' : 'Stok tidak mencukupi.')
    const after = modal === 'initial' ? amount : selected.stock + (modal === 'in' ? amount : -amount)
    updateIngredient(selected.id, { stock: after, ...(modal === 'initial' ? { minimum: Number(minimum) } : {}) })
    update('movements', (items) => [...items, {
      id: nextId(items, 'MOV-'), ingredientId: selected.id, ingredientName: selected.name,
      type: modal === 'initial' ? 'Stok awal' : modal === 'in' ? 'Stok masuk' : 'Stok keluar',
      quantity: amount, before: selected.stock, after, date: today(), reason: reason.trim() || 'Pencatatan manual',
    }])
    setModal(null)
  }
  const remove = (item) => {
    if (recipes.some((recipe) => recipe.ingredientId === item.id)) return window.alert('Bahan baku ini masih digunakan dalam resep. Hapus atau ubah resep terkait terlebih dahulu.')
    if (window.confirm(`Hapus bahan baku ${item.name}?`)) deleteIngredient(item.id)
  }
  const status = (item) => item.stock === null || item.minimum === null ? <StatusBadge>Belum diatur</StatusBadge>
    : item.stock <= item.minimum ? <StatusBadge tone="warning">Menipis</StatusBadge> : <StatusBadge tone="success">Aman</StatusBadge>
  const columns = [
    { key: 'id', label: 'ID Bahan Baku', render: (row) => <span className="id-text">{row.id}</span> },
    { key: 'name', label: 'Nama bahan baku', render: (row) => <strong>{row.name}</strong> },
    { key: 'category', label: 'Kategori' },
    { key: 'unit', label: 'Satuan beli' },
    { key: 'stock', label: 'Stok', render: (row) => row.stock === null ? '—' : `${row.stock.toLocaleString('id-ID')} ${row.recipeUnit}` },
    { key: 'minimum', label: 'Batas minimum', render: (row) => row.minimum === null ? '—' : `${row.minimum.toLocaleString('id-ID')} ${row.recipeUnit}` },
    { key: 'status', label: 'Status', render: status },
    { key: 'actions', label: 'Kelola', render: (row) => <div className="row-actions stock-actions"><button title="Stok awal / minimum" className="icon-button" onClick={() => openStock(row, 'initial')}><Settings2 size={16} /></button><button title="Stok masuk" className="icon-button" onClick={() => openStock(row, 'in')}><ArrowDownToLine size={16} /></button><button title="Stok keluar" className="icon-button" onClick={() => openStock(row, 'out')}><ArrowUpFromLine size={16} /></button><button title="Edit" className="icon-button" onClick={() => openEdit(row)}><Edit2 size={16} /></button><button title="Hapus" className="icon-button danger-icon" onClick={() => remove(row)}><Trash2 size={16} /></button></div> },
  ]
  const historyColumns = [
    { key: 'date', label: 'Tanggal' }, { key: 'ingredientName', label: 'Bahan baku' }, { key: 'type', label: 'Jenis' },
    { key: 'quantity', label: 'Jumlah', render: (row) => `${row.quantity} ${ingredients.find((i) => i.id === row.ingredientId)?.recipeUnit || ''}` },
    { key: 'before', label: 'Sebelum', render: (row) => row.before === null ? '—' : row.before },
    { key: 'after', label: 'Sesudah', render: (row) => row.after },
    { key: 'reason', label: 'Keterangan' },
  ]
  const usageRows = usageSummary.map((item) => ({ ...item, id: item.ingredientId }))
  const usageColumns = [
    { key: 'ingredientId', label: 'ID Bahan', render: (row) => <span className="id-text">{row.ingredientId}</span> },
    { key: 'ingredientName', label: 'Bahan baku', render: (row) => <strong>{row.ingredientName}</strong> },
    { key: 'usage', label: 'Pemakaian', render: (row) => `${row.usage.toLocaleString('id-ID')} ${row.recipeUnit}` },
    { key: 'purchaseQuantity', label: 'Setara pembelian', render: (row) => `${row.purchaseQuantity.toLocaleString('id-ID')} ${row.purchaseUnit}` },
    { key: 'estimatedCost', label: 'Estimasi biaya', render: (row) => money(row.estimatedCost) },
  ]
  return <>
    <nav className="stock-tabs" aria-label="Bagian bahan baku dan resep">{tabs.map((tab) => <button key={tab.id} type="button" className={`stock-tab ${activeTab === tab.id ? 'active' : ''}`} aria-pressed={activeTab === tab.id} onClick={() => selectTab(tab.id)}>{tab.label}</button>)}</nav>
    {activeTab === 'stock' && <section className="panel data-panel"><div className="table-toolbar table-toolbar-action"><SearchBox value={query} onChange={setQuery} placeholder="Cari bahan baku atau ID..." /><select className="select-control" value={category} onChange={(event) => setCategory(event.target.value)}><option>Semua kategori</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><span className="result-count">{rows.length} bahan</span><div className="toolbar-action"><button className="button button-primary" onClick={openNew}><Plus size={17} /> Tambah bahan</button></div></div><DataTable columns={columns} rows={rows} /></section>}
    {activeTab === 'recipes' && <Recipes />}
    {activeTab === 'history' && <section className="panel data-panel"><DataTable columns={historyColumns} rows={[...movements].reverse()} emptyText="Belum ada pergerakan stok." /></section>}
    {activeTab === 'usage' && <section className="panel data-panel"><DataTable columns={usageColumns} rows={usageRows} emptyText="Belum ada rekap pemakaian." /></section>}
    {(modal === 'new' || modal === 'edit') && <Modal title={modal === 'new' ? 'Tambah bahan baku' : 'Edit bahan baku'} onClose={() => setModal(null)}><form className="modal-form" onSubmit={submitIngredient}>
      <FormField label="Nama bahan baku" required><input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
      <FormField label="Kategori" required><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></FormField>
      <div className="form-row"><FormField label="Satuan pembelian" required><input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="Kg, Botol..." /></FormField><FormField label="Satuan resep" required><input value={form.recipeUnit} onChange={(e) => setForm({ ...form, recipeUnit: e.target.value })} placeholder="gr, ml..." /></FormField></div>
      <div className="form-row"><FormField label="Isi per satuan" required><input type="number" min="0.01" step="any" value={form.contents} onChange={(e) => setForm({ ...form, contents: e.target.value })} /></FormField><FormField label="Harga beli (Rp)" required><input type="number" min="0" value={form.buyPrice} onChange={(e) => setForm({ ...form, buyPrice: e.target.value })} /></FormField></div>
      {error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button className="button button-primary">Simpan bahan</button></div>
    </form></Modal>}
    {['initial','in','out'].includes(modal) && <Modal title={modal === 'initial' ? `Atur stok awal · ${selected.name}` : modal === 'in' ? `Stok masuk · ${selected.name}` : `Stok keluar · ${selected.name}`} onClose={() => setModal(null)}><form className="modal-form" onSubmit={submitStock}>
      {modal !== 'initial' && <div className="current-stock">Stok saat ini: <strong>{selected.stock === null ? 'Belum diatur' : `${selected.stock} ${selected.recipeUnit}`}</strong></div>}
      <FormField label={modal === 'initial' ? `Saldo awal (${selected.recipeUnit})` : `Jumlah (${selected.recipeUnit})`} required><input autoFocus type="number" min={modal === 'initial' ? 0 : 0.01} step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></FormField>
      {modal === 'initial' && <FormField label={`Batas minimum (${selected.recipeUnit})`} required><input type="number" min="0" step="any" value={minimum} onChange={(e) => setMinimum(e.target.value)} /></FormField>}
      {modal !== 'initial' && <FormField label="Keterangan"><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: pembelian supplier" /></FormField>}
      {error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button className="button button-primary">Simpan perubahan</button></div>
    </form></Modal>}
  </>
}
