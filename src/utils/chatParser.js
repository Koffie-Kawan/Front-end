// Parser pesanan bahasa sehari-hari untuk prototipe chatbot (berbasis aturan kata kunci).
// Nanti dapat diganti pemanggilan API chatbot (LLM) dengan keluaran yang sama:
//   { items: [{menuId, name, price, qty}], ambiguous: [{text, options: [menu]}], unknown: [string] }

const NUM_WORDS = { satu: 1, se: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10 };
const STOP = new Set(['mau', 'pesan', 'pesen', 'aku', 'saya', 'tolong', 'dong', 'ya', 'yah', 'kak', 'kakak', 'mas', 'mbak', 'min', 'gelas', 'cup', 'porsi', 'buah', 'biji', 'pake', 'pakai', 'minta', 'order', 'beli', 'nya', 'yang', 'sama', 'dan', 'plus', 'serta', 'terus', 'trus', 'lalu', 'dengan', 'sm', 'sama2', 'ok', 'oke', 'ga', 'gak', 'aja', 'deh', 'nih', 'x', 'pcs', 'untuk', 'buat', 'es', 'ice', 'hot', 'panas', 'dingin', 'minum', 'minuman']);

export const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/(\d+)\s*x\b/g, '$1 ')
    .replace(/\bx\s*(\d+)/g, ' $1 ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function lev(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);

export function parseOrder(text, menu) {
  const active = menu.filter((m) => m.aktif);
  const tokens = norm(text).split(' ').filter(Boolean);
  const defs = active.map((m) => ({ m, toks: norm(m.nama).split(' ') })).sort((a, b) => b.toks.length - a.toks.length);

  const used = new Array(tokens.length).fill(false);
  const found = []; // { m, start, end }

  // 1a) cocokkan nama menu persis (nama paling panjang diutamakan)
  for (const d of defs) {
    const n = d.toks.length;
    const target = d.toks.join(' ');
    for (let i = 0; i + n <= tokens.length; i++) {
      if (used.slice(i, i + n).some(Boolean)) continue;
      if (tokens.slice(i, i + n).join(' ') === target) {
        for (let k = i; k < i + n; k++) used[k] = true;
        found.push({ m: d.m, start: i, end: i + n - 1 });
        i += n - 1;
      }
    }
  }
  // 1b) toleransi salah ketik: ambil kandidat paling mirip, hanya jika pemenangnya jelas
  for (const len of [3, 2, 1]) {
    for (let i = 0; i + len <= tokens.length; i++) {
      if (used.slice(i, i + len).some(Boolean)) continue;
      const win = tokens.slice(i, i + len).join(' ');
      if (win.length < 5 || tokens.slice(i, i + len).some((t) => /^\d+$/.test(t) || t in NUM_WORDS || STOP.has(t))) continue;
      const scored = defs
        .filter((d) => d.toks.length === len)
        .map((d) => ({ d, s: sim(win, d.toks.join(' ')) }))
        .sort((a, b) => b.s - a.s);
      if (scored.length && scored[0].s >= 0.8 && (scored.length === 1 || scored[0].s - scored[1].s >= 0.04)) {
        for (let k = i; k < i + len; k++) used[k] = true;
        found.push({ m: scored[0].d.m, start: i, end: i + len - 1 });
        i += len - 1;
      }
    }
  }

  // 2) token tersisa -> cek ambigu ("kopi susu", "choco") atau tidak dikenal
  const ambiguous = [];
  const unknown = [];
  const isNum = (t) => /^\d+$/.test(t) || t in NUM_WORDS;
  let run = [];
  const flush = () => {
    if (!run.length) return;
    const words = run.map((r) => tokens[r]);
    const phrase = words.join(' ');
    const matches = defs.filter((d) => d.toks.join(' ').includes(phrase) || words.every((w) => d.toks.some((t) => t === w || (w.length > 3 && sim(w, t) >= 0.8))));
    if (matches.length >= 2) ambiguous.push({ text: phrase, options: matches.map((x) => x.m), at: run[0] });
    else if (matches.length === 1) found.push({ m: matches[0].m, start: run[0], end: run[run.length - 1] });
    else unknown.push(phrase);
    run = [];
  };
  tokens.forEach((t, i) => {
    if (used[i] || isNum(t) || STOP.has(t)) return flush();
    run.push(i);
  });
  flush();

  // 3) jumlah: angka tepat sebelum nama (utama) atau tepat sesudahnya
  found.sort((a, b) => a.start - b.start);
  const claimed = new Set();
  const qtyAt = (idx) => {
    if (idx < 0 || idx >= tokens.length || claimed.has(idx)) return null;
    const t = tokens[idx];
    if (/^\d+$/.test(t)) return { v: Math.min(parseInt(t, 10), 50), idx };
    if (t in NUM_WORDS) return { v: NUM_WORDS[t], idx };
    return null;
  };
  const skipStop = (idx, dir) => {
    while (idx >= 0 && idx < tokens.length && STOP.has(tokens[idx]) && ['gelas', 'cup', 'porsi', 'buah', 'pcs', 'biji'].includes(tokens[idx])) idx += dir;
    return idx;
  };
  const items = [];
  found.forEach((f) => {
    let q = qtyAt(skipStop(f.start - 1, -1)) || qtyAt(skipStop(f.end + 1, 1));
    if (q) claimed.add(q.idx);
    const qty = q ? Math.max(1, q.v) : 1;
    const ex = items.find((i) => i.menuId === f.m.id);
    if (ex) ex.qty += qty;
    else items.push({ menuId: f.m.id, name: f.m.nama, price: f.m.harga, qty });
  });

  return { items, ambiguous, unknown };
}
