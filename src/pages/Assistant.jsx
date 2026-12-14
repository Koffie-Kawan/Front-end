import { useMemo, useState } from 'react'
import { Bot, Eraser, Send, UserRound } from 'lucide-react'
import { useData } from '../hooks/DataContext'
import { aggregateSales, money, projectRecipeNeeds, today } from '../utils/format'

const suggestions = [
  'Menu apa yang paling laris?',
  'Bagaimana penjualan bulan ini?',
  'Bahan baku apa yang stoknya menipis?',
  'Apa rekomendasi pembelian bahan baku?',
  'Menu apa yang cocok dipromosikan?',
]

function analyze(question, { transactions, menus, ingredients, recipes }) {
  const prompt = question.toLowerCase()
  const sales = aggregateSales(transactions)
  const month = today().slice(0, 7)
  const monthRows = transactions.filter((tx) => tx.date.startsWith(month))
  const monthlySales = monthRows.reduce((sum, tx) => sum + tx.total, 0)
  const low = ingredients.filter((item) => item.stock !== null && item.minimum !== null && item.stock <= item.minimum)
  const unset = ingredients.filter((item) => item.stock === null || item.minimum === null)
  const needs = projectRecipeNeeds(transactions, recipes)
  const needRows = [...needs.entries()].map(([id, quantity]) => ({ item: ingredients.find((row) => row.id === id), quantity }))
    .filter(({ item }) => item).sort((a, b) => b.quantity - a.quantity)

  if (/(laris|terjual|favorit|populer)/.test(prompt)) {
    if (!sales.length) return 'Belum ada data transaksi untuk menentukan menu terlaris. Setelah penjualan dicatat, peringkat menu akan dihitung dari jumlah porsi.'
    return `Berdasarkan ${transactions.length} transaksi yang tercatat, menu terlaris adalah ${sales.slice(0, 3).map((item, index) => `${index + 1}) ${item.name} (${item.quantity} porsi; ${money(item.sales)})`).join('; ')}. Peringkat dihitung dari jumlah porsi pada transaksi lokal.`
  }
  if (/(bulan|penjualan|omzet|pendapatan)/.test(prompt)) {
    if (!monthRows.length) return `Belum ada transaksi pada bulan ini (${month}). Data historis tersedia sebanyak ${transactions.length} transaksi; filter periode di Laporan Keuangan untuk melihat tren sebelumnya.`
    return `Pada ${month}, tercatat ${monthRows.length} transaksi dengan total penjualan ${money(monthlySales)}. Rata-rata nilai transaksi ${money(monthlySales / monthRows.length)}. Nilai ini hanya mencakup transaksi di bulan berjalan pada data aplikasi.`
  }
  if (/(menipis|stok|minimum|habis)/.test(prompt) && !/(rekomendasi|pembelian|beli|pesan)/.test(prompt)) {
    if (!low.length && !unset.length) return `Tidak ada bahan baku di bawah batas minimum dari ${ingredients.length} bahan yang telah diatur.`
    const lowText = low.length ? `Stok di batas minimum atau lebih rendah: ${low.map((item) => `${item.name} (${item.stock} ${item.recipeUnit}, minimum ${item.minimum})`).join('; ')}.` : 'Belum ada stok yang berada di bawah minimum.'
    const unsetText = unset.length ? ` Saldo/minimum belum diatur untuk ${unset.length} bahan, sehingga statusnya belum dapat dinilai.` : ''
    return `${lowText}${unsetText}`
  }
  if (/(rekomendasi|pembelian|beli|pesan)/.test(prompt)) {
    if (!needRows.length) return 'Belum ada data transaksi dan resep yang cukup untuk menghitung kebutuhan bahan. Masukkan resep dan transaksi terlebih dahulu.'
    const recommendations = needRows.slice(0, 5).map(({ item, quantity }) => {
      if (item.stock === null) return `${item.name}: kebutuhan historis ${quantity} ${item.recipeUnit}; saldo belum diatur, hitung kebutuhan pembelian setelah stok opname.`
      const gap = Math.max(0, quantity - item.stock)
      return `${item.name}: kebutuhan historis ${quantity} ${item.recipeUnit}, stok ${item.stock} ${item.recipeUnit}${gap ? `; selisih terhadap pemakaian historis ${gap} ${item.recipeUnit}` : '; stok tercatat mencukupi pemakaian historis'}`
    })
    return `Prioritas berdasarkan proyeksi 30 hari aktif dari rerata hari transaksi × resep (bukan saldo aktual): ${recommendations.join('; ')}. ${unset.length ? `${unset.length} bahan masih belum disetel; lakukan stok opname sebelum pembelian.` : 'Tinjau periode pemakaian dan stok fisik sebelum memesan.'}`
  }
  if (/(promosi|dipromosikan|promo)/.test(prompt)) {
    if (sales.length < 2) return 'Data transaksi belum cukup untuk membandingkan performa menu. Tambahkan transaksi agar rekomendasi promosi berbasis penjualan dapat dibuat.'
    const soldIds = new Set(sales.map((item) => item.name))
    const least = sales.slice().sort((a, b) => a.quantity - b.quantity).slice(0, 3)
    const untracked = menus.filter((item) => item.active && !soldIds.has(item.name)).slice(0, 3)
    return `Menu dengan penjualan terendah pada catatan saat ini: ${least.map((item) => `${item.name} (${item.quantity} porsi)`).join(', ')}.${untracked.length ? ` Menu aktif tanpa penjualan tercatat: ${untracked.map((item) => item.name).join(', ')}.` : ''} Pertimbangkan menampilkan menu-menu tersebut sebagai rekomendasi atau bundel dan ukur hasil penjualan berikutnya; data ini tidak membuktikan penyebab rendahnya penjualan.`
  }
  return `Saya menganalisis data lokal Koffie Kawan. Saat ini ada ${menus.length} menu, ${ingredients.length} bahan baku, ${recipes.length} baris resep, dan ${transactions.length} transaksi dengan total penjualan ${money(transactions.reduce((sum, tx) => sum + tx.total, 0))}. Tanyakan tentang menu terlaris, tren penjualan, status stok, pembelian, atau promosi agar saya dapat menghitung jawaban yang lebih spesifik.`
}

export default function Assistant() {
  const { aiHistory, update, transactions, menus, ingredients, recipes } = useData()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const history = aiHistory || []
  const inputs = useMemo(() => ({ transactions, menus, ingredients, recipes }), [transactions, menus, ingredients, recipes])
  const send = async (value = text) => {
    const question = value.trim()
    if (!question || loading) return
    const userMessage = { id: `chat-${Date.now()}`, role: 'user', text: question, time: new Date().toISOString() }
    update('aiHistory', (rows) => [...rows, userMessage])
    setText('')
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    const answer = { id: `chat-${Date.now()}-answer`, role: 'assistant', text: analyze(question, inputs), time: new Date().toISOString() }
    update('aiHistory', (rows) => [...rows, answer])
    setLoading(false)
  }
  const clear = () => {
    if (history.length && window.confirm('Hapus seluruh riwayat percakapan AI?')) update('aiHistory', [])
  }
  return <section className="assistant-panel">
      <div className="assistant-chat-tools"><span>Simulasi AI · Data diproses secara lokal</span>{history.length > 0 && <button onClick={clear} aria-label="Hapus riwayat chat"><Eraser size={14} /></button>}</div>
      <div className="chat-stream">{!history.length && <div className="assistant-welcome"><div className="assistant-avatar"><Bot size={23} /></div><h2>Ada yang ingin dianalisis?</h2><p>Pilih pertanyaan di bawah atau tulis pertanyaan Anda. Jawaban dihitung langsung dari data aplikasi.</p><div className="suggestion-list">{suggestions.map((item) => <button key={item} onClick={() => send(item)}>{item}<span>↗</span></button>)}</div></div>}
        {history.map((message) => <div key={message.id} className={`chat-message ${message.role === 'user' ? 'chat-user' : 'chat-assistant'}`}><span className="chat-avatar">{message.role === 'user' ? <UserRound size={17} /> : <Bot size={17} />}</span><div className="chat-bubble"><span className="chat-role">{message.role === 'user' ? 'Anda' : 'Analisis Koffie Kawan'}</span><p>{message.text}</p></div></div>)}
        {loading && <div className="chat-message chat-assistant"><span className="chat-avatar"><Bot size={17} /></span><div className="chat-bubble"><span className="typing-indicator"><i /><i /><i /></span><small>Menganalisis data lokal...</small></div></div>}
      </div>
      {history.length > 0 && <div className="chat-suggestions-inline">{suggestions.slice(0, 3).map((item) => <button key={item} onClick={() => send(item)}>{item}</button>)}</div>}
      <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); send() }}><textarea value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send() } }} rows="1" placeholder="Tanyakan tentang penjualan, stok, atau menu..." /><button className="button button-primary" disabled={!text.trim() || loading} aria-label="Kirim pertanyaan"><Send size={17} /></button></form>
    </section>
}
