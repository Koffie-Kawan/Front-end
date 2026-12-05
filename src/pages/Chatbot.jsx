import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../services/store';
import { buildReport } from '../utils/report';
import { rupiah } from '../utils/format';

let uid = 0;
const nid = () => ++uid;
const GREET = /^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi)\b/;
const QUICK_QUESTIONS = ['Omzet bulan ini', 'Menu terlaris bulan ini', 'Minta rekomendasi'];

function monthReports(orders, now) {
  const currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  const previousTo = new Date(
    previousStart.getFullYear(),
    previousStart.getMonth(),
    Math.min(now.getDate(), previousLastDay),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds(),
  );
  return {
    current: buildReport(orders, currentStart, now),
    previous: buildReport(orders, previousStart, previousTo),
    currentLabel: new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(now),
    previousLabel: new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(previousStart),
  };
}

function answerQuestion(text, orders, bahan, now = new Date()) {
  const query = text.toLowerCase().trim();
  const { current, previous, currentLabel, previousLabel } = monthReports(orders, now);
  const lowStock = bahan.filter((item) => item.stok <= item.min);

  if (GREET.test(query)) {
    return 'Halo! Saya bisa bantu cek omzet bulan ini, menu terlaris, kondisi stok, dan insight operasional.';
  }

  if (/\bstok\b|\bbahan\b/.test(query)) {
    if (!lowStock.length) return 'Stok semua bahan masih di atas batas minimum.';
    return `Ada ${lowStock.length} bahan yang perlu diperhatikan:\n${lowStock
      .map((item) => `• ${item.nama}: ${item.stok} ${item.satuan} (batas minimum ${item.min} ${item.satuan})`)
      .join('\n')}\n\nPertimbangkan untuk menjadwalkan pengadaan bahan tersebut.`;
  }

  if (/terlaris|paling laku|menu favorit|menu apa/.test(query)) {
    if (!current.top.length) return `Belum ada transaksi lunas pada ${currentLabel}, jadi menu terlaris belum bisa ditentukan.`;
    return `Menu terlaris ${currentLabel} berdasarkan jumlah item terjual:\n${current.top
      .slice(0, 3)
      .map((item, index) => `${index + 1}. ${item.name} — ${item.qty} terjual`)
      .join('\n')}\n\nData hanya menghitung transaksi yang sudah dibayar.`;
  }

  if (/insight|rekomendasi|saran|performa|strategi/.test(query)) {
    if (!current.count) return `Belum ada transaksi lunas pada ${currentLabel}. Setelah ada transaksi, saya bisa membandingkan omzet dan menu terlaris.`;
    const lines = [
      `Omzet ${currentLabel} sampai hari ini: ${rupiah(current.total)} dari ${current.count} transaksi.`,
    ];
    if (previous.total > 0) {
      const change = Math.round(((current.total - previous.total) / previous.total) * 100);
      lines.push(`Dibanding periode yang sama pada ${previousLabel}, omzet ${change >= 0 ? 'naik' : 'turun'} ${Math.abs(change)}% (${rupiah(previous.total)}).`);
    } else {
      lines.push(`Belum ada data omzet pada periode pembanding ${previousLabel}.`);
    }
    if (current.top.length) lines.push(`Menu terlaris saat ini ${current.top[0].name} (${current.top[0].qty} terjual); jaga ketersediaan bahan dan stok menu ini.`);
    if (lowStock.length) lines.push(`Periksa stok ${lowStock.map((item) => item.nama).join(', ')} karena sudah mencapai batas minimum.`);
    else lines.push('Stok bahan masih di atas batas minimum.');
    return lines.join('\n\n');
  }

  if (/omzet|pendapatan|pemasukan|revenue|bulan ini|bulan berjalan|keuangan/.test(query)) {
    const lines = [`Omzet ${currentLabel} sampai hari ini adalah ${rupiah(current.total)} dari ${current.count} transaksi lunas.`];
    if (previous.total > 0) {
      const change = Math.round(((current.total - previous.total) / previous.total) * 100);
      lines.push(`Pada periode yang sama ${previousLabel}, omzet ${rupiah(previous.total)}; bulan ini ${change >= 0 ? 'naik' : 'turun'} ${Math.abs(change)}%.`);
    } else {
      lines.push(`Belum ada data transaksi lunas pada periode pembanding ${previousLabel}.`);
    }
    return lines.join('\n\n');
  }

  return 'Saya bisa bantu analisis data operasional. Coba tanyakan “omzet bulan ini berapa?”, “menu terlaris apa?”, “stok apa yang menipis?”, atau minta “insight dan rekomendasi”.';
}

export default function Chatbot({ embedded = false, onClose }) {
  const { orders, bahan } = useStore();
  const [msgs, setMsgs] = useState(() => [
    { id: nid(), kind: 'bot', text: 'Halo, Pemilik! Saya asisten internal Koffie Kawan.' },
    { id: nid(), kind: 'bot', text: 'Tanyakan omzet bulan ini, menu terlaris, kondisi stok, atau minta rekomendasi dari data operasional.' },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, typing]);

  const send = (text) => {
    const value = String(text).trim();
    if (!value || typing) return;
    setMsgs((items) => [...items, { id: nid(), kind: 'user', text: value }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setMsgs((items) => [...items, { id: nid(), kind: 'bot', text: answerQuestion(value, orders, bahan) }]);
      setTyping(false);
    }, 350);
  };

  return (
    <div className={`chat-page${embedded ? ' chat-page-embedded' : ''}`}>
      <div className={`chat-shell${embedded ? ' chat-shell-embedded' : ''}`}>
        <header className="chat-head">
          <img src="/logo.jpg" alt="" />
          <div>
            <b>Chat Koffie Kawan</b>
            <small>Tanya omzet, menu terlaris, dan kondisi stok</small>
          </div>
          {embedded && <button className="btn btn-ghost btn-sm chat-close" onClick={onClose} aria-label="Tutup chat"><X size={20} /></button>}
        </header>

        <div className="chat-body" role="log" aria-live="polite">
          {msgs.map((message) => (
            <div key={message.id} className={`msg ${message.kind}`}>{message.text}</div>
          ))}
          {typing && <div className="msg bot" aria-label="Mengetik"><span className="typing"><i /><i /><i /></span></div>}
          <div ref={endRef} />
        </div>

        <div className="chat-quick" aria-label="Pertanyaan cepat">
          {QUICK_QUESTIONS.map((question) => (
            <button key={question} className="chip" onClick={() => send(question)}>{question}</button>
          ))}
        </div>
        <form className="chat-input" onSubmit={(event) => { event.preventDefault(); send(input); }}>
          <input
            className="input"
            placeholder="Tanyakan kondisi bisnis..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="Tanyakan kondisi bisnis"
          />
          <button className="btn btn-primary" disabled={typing}>Kirim</button>
        </form>
      </div>
    </div>
  );
}
