import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../services/store';
import { createChatbotOrder, createUnrecognizedChatOrder, PAYMENT_METHODS } from '../services/api';
import { parseOrder, norm } from '../utils/chatParser';
import { rupiah } from '../utils/format';

let uid = 0;
const nid = () => ++uid;
const GREET = /^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi|assalamualaikum|p)\b/;

export default function Chatbot() {
  const { menu } = useStore();
  const [msgs, setMsgs] = useState(() => [
    { id: nid(), kind: 'bot', text: 'Halo! Mau pesan apa hari ini?' },
    { id: nid(), kind: 'bot', text: 'Tulis pesananmu seperti ngobrol biasa, mis. “kopi susu jawa 2 sama yakult 1”. Ketik “menu” untuk lihat daftar menu.' },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, typing]);

  const push = (m) => setMsgs((l) => [...l, { id: nid(), ...m }]);
  const patch = (id, p) => setMsgs((l) => l.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const reply = (fn, delay = 500) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      fn();
    }, delay);
  };

  const menuText = () => {
    const by = {};
    menu.filter((m) => m.aktif).forEach((m) => (by[m.kategori] = [...(by[m.kategori] || []), m]));
    return Object.entries(by)
      .map(([k, list]) => `${k}\n${list.map((m) => `• ${m.nama} — ${rupiah(m.harga)}`).join('\n')}`)
      .join('\n\n');
  };

  const handle = (text) => {
    const t = norm(text);
    if (['menu', 'daftar menu', 'lihat menu', 'list menu'].includes(t)) return reply(() => push({ kind: 'bot', text: menuText() }), 350);
    if (['batal', 'cancel'].includes(t)) return reply(() => push({ kind: 'bot', text: 'Oke, dibatalkan. Mau pesan apa lagi?' }), 300);

    const r = parseOrder(text, menu);
    if (r.items.length) {
      return reply(() =>
        push({
          kind: 'confirm',
          items: r.items,
          total: r.items.reduce((a, i) => a + i.price * i.qty, 0),
          note: r.unknown.length || r.ambiguous.length ? `Bagian “${[...r.unknown, ...r.ambiguous.map((a) => a.text)].join(', ')}” belum kukenali, ya. Cek lagi sebelum pesan.` : '',
          payment: null,
          state: 'pending',
          error: '',
        }),
      );
    }
    if (r.ambiguous.length) {
      const a = r.ambiguous[0];
      const qty = (norm(text).match(/\d+/) || ['1'])[0];
      return reply(() => push({ kind: 'clarify', text: `“${a.text}” ada beberapa pilihan. Yang mana?`, options: a.options.slice(0, 6), qty }));
    }
    if (GREET.test(t) && !r.unknown.length) return reply(() => push({ kind: 'bot', text: 'Halo juga! Mau pesan apa? Ketik “menu” untuk lihat daftar menu.' }), 350);
    return reply(() => push({ kind: 'fallback', raw: text, state: 'pending' }));
  };

  const send = (text) => {
    const v = String(text).trim();
    if (!v || busy.current) return;
    push({ kind: 'user', text: v });
    setInput('');
    handle(v);
  };

  const confirm = async (m) => {
    if (!m.payment) return patch(m.id, { error: 'Pilih cara bayar dulu ya.' });
    try {
      const o = await createChatbotOrder({ items: m.items, paymentMethod: m.payment });
      patch(m.id, { state: 'done', error: '' });
      push({ kind: 'done', code: o.code, total: o.total, payment: m.payment });
    } catch (e) {
      patch(m.id, { error: e.message });
    }
  };
  const toManual = async (m) => {
    const o = await createUnrecognizedChatOrder(m.raw);
    patch(m.id, { state: 'done' });
    push({ kind: 'bot', text: `Oke, pesananmu sudah diteruskan ke kasir (${o.code}). Kasir akan mencatatnya secara manual.` });
  };

  return (
    <div className="chat-page">
      <div className="chat-shell">
        <header className="chat-head">
          <img src="/logo.jpg" alt="" />
          <div>
            <b>Koffie Kawan</b>
            <small>Pesan lewat chat, nanti diteruskan ke kasir</small>
          </div>
          <Link to="/login" className="btn btn-ghost btn-sm back">Staf</Link>
        </header>

        <div className="chat-body" role="log" aria-live="polite">
          {msgs.map((m) => {
            if (m.kind === 'bot' || m.kind === 'user') return <div key={m.id} className={`msg ${m.kind}`}>{m.text}</div>;
            if (m.kind === 'clarify')
              return (
                <div key={m.id} className="bubble-card">
                  <span>{m.text}</span>
                  <div className="chips">
                    {m.options.map((o) => (
                      <button key={o.id} className="chip" onClick={() => send(`${m.qty} ${o.nama}`)}>{o.nama}</button>
                    ))}
                  </div>
                </div>
              );
            if (m.kind === 'confirm')
              return (
                <div key={m.id} className="bubble-card">
                  <span>Pesanan kamu sudah benar?</span>
                  <hr />
                  {m.items.map((i) => (
                    <div className="ln" key={i.menuId}><span>{i.qty} x {i.name}</span><span>{rupiah(i.price * i.qty)}</span></div>
                  ))}
                  <div className="ln tot"><span>Total</span><span>{rupiah(m.total)}</span></div>
                  <hr />
                  {m.note && <div className="manual-banner">{m.note}</div>}
                  {m.state === 'pending' ? (
                    <>
                      <span className="ask">Bayar pakai apa?</span>
                      <div className="seg">
                        {PAYMENT_METHODS.map((p) => (
                          <button key={p} aria-pressed={m.payment === p} onClick={() => patch(m.id, { payment: p, error: '' })}>{p}</button>
                        ))}
                      </div>
                      {m.error && <div className="form-error" role="alert">{m.error}</div>}
                      <div className="seg">
                        <button className="btn btn-primary" style={{ background: 'var(--brand)', color: '#fff' }} onClick={() => confirm(m)}>Ya, pesan</button>
                        <button onClick={() => { patch(m.id, { state: 'changed' }); reply(() => push({ kind: 'bot', text: 'Oke, silakan tulis ulang pesananmu.' }), 300); }}>Ubah</button>
                      </div>
                    </>
                  ) : (
                    <span className="ask">{m.state === 'done' ? `Pesanan dibuat · bayar ${m.payment}` : 'Pesanan diubah'}</span>
                  )}
                </div>
              );
            if (m.kind === 'fallback')
              return (
                <div key={m.id} className="bubble-card dashed">
                  <span>Maaf, aku belum paham pesananmu. Mau pesan langsung ke kasir?</span>
                  {m.state === 'pending' ? (
                    <button className="btn btn-block" style={{ borderColor: 'var(--brand)' }} onClick={() => toManual(m)}>Pesan manual ke kasir</button>
                  ) : (
                    <span className="ask">Pesanan diteruskan ke kasir</span>
                  )}
                </div>
              );
            if (m.kind === 'done')
              return (
                <div key={m.id} className="bubble-card done">
                  <b>Pesanan terkirim ke kasir</b>
                  <div className="ln"><span>No. pesanan</span><span className="mono" style={{ fontSize: 13 }}>{m.code}</span></div>
                  <div className="ln"><span>Total</span><b>{rupiah(m.total)}</b></div>
                  <span className="ask">Bayar {m.payment} di kasir saat pesananmu siap. Terima kasih!</span>
                </div>
              );
            return null;
          })}
          {typing && <div className="msg bot" aria-label="Mengetik"><span className="typing"><i /><i /><i /></span></div>}
          <div ref={endRef} />
        </div>

        <div className="chat-quick">
          <button className="chip" onClick={() => send('menu')}>Lihat menu</button>
          <button className="chip" onClick={() => send('kopi susu jawa 2 sama yakult 1')}>Contoh pesanan</button>
          <button className="chip" onClick={() => send('pizza 3')}>Contoh tidak paham</button>
        </div>
        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input className="input" placeholder="Tulis pesananmu..." value={input} onChange={(e) => setInput(e.target.value)} aria-label="Tulis pesananmu" />
          <button className="btn btn-primary">Kirim</button>
        </form>
      </div>
    </div>
  );
}
