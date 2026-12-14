import { useMemo, useState } from 'react'
import { Eye, FileSpreadsheet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { downloadExcel } from '../utils/exportExcel'
import { useData } from '../hooks/DataContext'
import { money, shortDate } from '../utils/format'
import { DataTable, FormField, Modal, StatusBadge } from '../components/UI'

export default function Reports({ historyOnly = false }) {
  const { transactions } = useData()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [payment, setPayment] = useState('Semua metode')
  const [selected, setSelected] = useState(null)
  const [exportError, setExportError] = useState('')
  const filtered = useMemo(() => transactions.filter((tx) => (!from || tx.date >= from) && (!to || tx.date <= to)
    && (payment === 'Semua metode' || tx.paymentMethod === payment)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)), [transactions, from, to, payment])
  const total = filtered.reduce((sum, tx) => sum + Number(tx.total), 0)
  const methods = ['Tunai', 'QRIS', 'Transfer'].map((name) => ({
    name, sales: filtered.filter((tx) => tx.paymentMethod === name).reduce((sum, tx) => sum + Number(tx.total), 0),
    count: filtered.filter((tx) => tx.paymentMethod === name).length,
  }))
  const chartData = useMemo(() => {
    const groups = new Map()
    filtered.forEach((tx) => groups.set(tx.date, (groups.get(tx.date) || 0) + tx.total))
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, sales]) => ({ date: date.slice(5), sales }))
  }, [filtered])
  const exportExcel = async () => {
    setExportError('')
    try {
      const rows = [
        ['Koffie Kawan — Laporan Keuangan'],
        ['Periode', from || 'Semua tanggal', 's.d.', to || 'Semua tanggal'],
        ['Jumlah transaksi', filtered.length], ['Total penjualan (Rp)', total],
        ...methods.map((method) => [`Penjualan ${method.name} (Rp)`, method.sales]),
        [],
        ['ID Transaksi', 'Tanggal', 'ID Menu', 'Nama Menu', 'Kategori', 'Jumlah', 'Harga Satuan (Rp)', 'Total (Rp)', 'Metode Pembayaran', 'Yang Melayani'],
        ...filtered.flatMap((tx) => tx.items.map((item) => [tx.id, tx.date, item.menuId, item.menuName, item.category, item.quantity, item.unitPrice, item.total, tx.paymentMethod, tx.servedBy])),
      ]
      downloadExcel(rows, `laporan-koffie-kawan-${from || 'semua'}-${to || 'semua'}.xlsx`)
    } catch (error) {
      setExportError(`Ekspor Excel gagal: ${error.message}`)
    }
  }
  const columns = [
    { key: 'id', label: 'ID Transaksi', render: (row) => <span className="id-text">{row.id}</span> },
    { key: 'date', label: 'Tanggal', render: (row) => shortDate(row.date) },
    { key: 'items', label: 'Item', render: (row) => row.items.map((item) => `${item.menuName} ×${item.quantity}`).join(', ') },
    { key: 'paymentMethod', label: 'Pembayaran', render: (row) => <StatusBadge>{row.paymentMethod}</StatusBadge> },
    { key: 'servedBy', label: 'Dilayani' },
    { key: 'total', label: 'Total', render: (row) => <strong>{money(row.total)}</strong> },
    { key: 'detail', label: '', render: (row) => <button className="icon-button" title="Detail transaksi" onClick={() => setSelected(row)}><Eye size={16} /></button> },
  ]
  return <>
    {!historyOnly && <><div className="filter-bar panel"><FormField label="Dari tanggal"><input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} /></FormField><FormField label="Sampai tanggal"><input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} /></FormField><FormField label="Metode pembayaran"><select value={payment} onChange={(e) => setPayment(e.target.value)}><option>Semua metode</option><option>Tunai</option><option>QRIS</option><option>Transfer</option></select></FormField><button className="button button-text" onClick={() => { setFrom(''); setTo(''); setPayment('Semua metode') }}>Reset filter</button><button className="button button-primary filter-export" onClick={exportExcel}><FileSpreadsheet size={17} /> Ekspor Excel</button></div>
      {exportError && <div className="form-error report-export-error">{exportError}</div>}
      <div className="stat-grid report-stats"><article className="stat-card"><span className="stat-label">Total penjualan</span><strong>{money(total)}</strong><small>{filtered.length} transaksi dalam periode</small></article><article className="stat-card"><span className="stat-label">Transaksi</span><strong>{filtered.length}</strong><small>Data historis + POS</small></article>{methods.map((row) => <article className="stat-card" key={row.name}><span className="stat-label">Penjualan {row.name}</span><strong>{money(row.sales)}</strong><small>{row.count} transaksi</small></article>)}</div>
      <section className="panel chart-panel report-chart"><div className="panel-heading"><div><h2>Grafik penjualan</h2><p>Nilai penjualan per tanggal dalam hasil filter</p></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}><CartesianGrid stroke="#eee9e2" vertical={false} /><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 14, fill: '#8f8982' }} /><YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} tickLine={false} axisLine={false} tick={{ fontSize: 14, fill: '#8f8982' }} /><Tooltip formatter={(value) => money(value)} /><Bar dataKey="sales" name="Penjualan" fill="#80644d" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></section></>}
    <section className="panel data-panel"><div className="panel-heading"><div><h2>{historyOnly ? 'Semua transaksi' : 'Rincian transaksi'}</h2><p>{filtered.length} transaksi ditampilkan</p></div>{!historyOnly && <span className="result-count">{money(total)}</span>}</div><DataTable columns={columns} rows={filtered} emptyText="Tidak ada transaksi pada periode yang dipilih." /></section>
    {selected && <Modal title={`Detail transaksi · ${selected.id}`} onClose={() => setSelected(null)}><div className="transaction-detail"><div><span>Tanggal</span><strong>{shortDate(selected.date)}</strong><span>Metode pembayaran</span><strong>{selected.paymentMethod}</strong><span>Dilayani</span><strong>{selected.servedBy}</strong></div><div className="receipt-lines">{selected.items.map((item, index) => <div key={index}><span>{item.menuName} × {item.quantity}<small>{money(item.unitPrice)} / item</small></span><strong>{money(item.total)}</strong></div>)}</div><div className="receipt-total"><span>Total transaksi</span><strong>{money(selected.total)}</strong></div></div><div className="modal-actions"><button className="button button-primary" onClick={() => setSelected(null)}>Tutup</button></div></Modal>}
  </>
}
