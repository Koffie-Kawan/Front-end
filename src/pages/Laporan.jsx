import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../services/store';
import { buildReport, METHODS, reportToCsv } from '../utils/report';
import { endOfDay, fromInputDate, presetRange, startOfDay } from '../utils/dates';
import { fmtDayMonth, rupiah } from '../utils/format';
import BarChart from '../components/BarChart';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

const PRESETS = [
  ['hari', 'Hari ini'],
  ['minggu', 'Minggu ini'],
  ['bulan', 'Bulan ini'],
  ['semua', 'Semua data'],
];
const PAGE = 50;

export default function Laporan() {
  const { orders, menu } = useStore();
  const navigate = useNavigate();
  const [preset, setPreset] = useState('semua');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [limit, setLimit] = useState(PAGE);

  const range = useMemo(() => {
    if (preset === 'custom') {
      const f = fromInputDate(from);
      const t = fromInputDate(to);
      return { from: f ? startOfDay(f) : null, to: t ? endOfDay(t) : null };
    }
    return presetRange(preset);
  }, [preset, from, to]);

  const report = useMemo(() => buildReport(orders, range.from, range.to), [orders, range]);
  const menuById = useMemo(() => new Map(menu.map((item) => [item.id, item])), [menu]);
  const tableRows = useMemo(
    () => {
      const sorted = [...report.rows].sort((a, b) => {
        if (Number.isInteger(a.no) && Number.isInteger(b.no)) return a.no - b.no;
        if (Number.isInteger(a.no)) return -1;
        if (Number.isInteger(b.no)) return 1;
        return new Date(a.paidAt) - new Date(b.paidAt);
      });
      let nextNo = 1;
      return sorted.flatMap((order) => order.items.map((item) => {
        const no = Number.isInteger(order.no) && order.items.length === 1 ? order.no : nextNo;
        nextNo += 1;
        return { order, item, no };
      }));
    },
    [report.rows],
  );
  const pay = (m) => (report.total ? Math.round((report.byMethod[m] / report.total) * 100) : 0);

  const label = useMemo(() => {
    if (preset === 'semua' || (!range.from && !range.to)) {
      if (!report.rows.length) return 'Semua data';
      const t = report.rows.map((r) => new Date(r.paidAt));
      return `${fmtDayMonth(new Date(Math.min(...t)))} – ${fmtDayMonth(new Date(Math.max(...t)))} ${new Date(Math.max(...t)).getFullYear()}`;
    }
    const f = range.from ? fmtDayMonth(range.from) : '...';
    const t = range.to ? fmtDayMonth(range.to) : '...';
    return f === t ? `${f} ${range.to.getFullYear()}` : `${f} – ${t} ${(range.to || range.from).getFullYear()}`;
  }, [preset, range, report.rows]);

  const pickPreset = (p) => {
    setPreset(p);
    setFrom('');
    setTo('');
    setLimit(PAGE);
  };
  const onDate = (setter) => (e) => {
    setter(e.target.value);
    setPreset('custom');
    setLimit(PAGE);
  };

  const downloadCsv = () => {
    const blob = new Blob([reportToCsv(report, menu)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-koffie-kawan-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  };
  const print = () => {
    setExportOpen(false);
    setTimeout(() => window.print(), 150);
  };

  const hasData = report.count > 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Laporan Keuangan</h1>
          <p>Pemasukan dari semua transaksi, dipisah tunai, QRIS, dan transfer.</p>
        </div>
        <div className="page-actions no-print">
          <button className="btn btn-primary" onClick={() => setExportOpen(true)}>Cetak / Unduh Laporan</button>
        </div>
      </div>
      <p className="print-only" style={{ marginBottom: 12 }}><b>Koffie Kawan</b> — Laporan Keuangan, periode {label}</p>

      <div className="range-bar no-print">
        <div className="chips" role="group" aria-label="Periode">
          {PRESETS.map(([k, l]) => (
            <button key={k} className="chip" aria-pressed={preset === k} onClick={() => pickPreset(k)}>{l}</button>
          ))}
        </div>
        <div className="field">
          <label className="label" htmlFor="from">Dari tanggal</label>
          <input id="from" type="date" className="input" value={from} onChange={onDate(setFrom)} />
        </div>
        <div className="field">
          <label className="label" htmlFor="to">Sampai tanggal</label>
          <input id="to" type="date" className="input" value={to} onChange={onDate(setTo)} />
        </div>
      </div>
      <p className="muted" style={{ marginTop: -8, marginBottom: 16, fontSize: 13.5 }}>Periode: <b style={{ color: 'var(--ink)' }}>{label}</b></p>

      <div className="stats">
        <div className="card stat hl"><small>Total pemasukan</small><b>{rupiah(report.total)}</b></div>
        {METHODS.map((m) => (
          <div className="card stat" key={m}><small>{m}</small><b>{rupiah(report.byMethod[m])}</b></div>
        ))}
        <div className="card stat"><small>Jumlah transaksi</small><b>{report.count}</b></div>
      </div>

      <div className="grid-2">
        <div className="card card-pad">
          <h2>{report.series.title}</h2>
          {hasData && report.series.data.length ? (
            <>
              <BarChart data={report.series.data} />
              <p className="chart-foot">Batang gelap = pemasukan tertinggi. Geser ke samping bila grafik panjang.</p>
            </>
          ) : (
            <div className="chart-empty">Belum ada transaksi pada periode ini</div>
          )}
        </div>
        <div className="card card-pad">
          <h2>Menu terlaris</h2>
          {report.top.length ? (
            <ol className="rank">
              {report.top.map((t, i) => (
                <li key={t.name}><span className="n">{i + 1}</span><span className="t">{t.name}</span><span className="q">{t.qty} terjual</span></li>
              ))}
            </ol>
          ) : (
            <div className="chart-empty">Belum ada data</div>
          )}
        </div>
      </div>

      <div className="grid-2 even">
        <div className="card card-pad">
          <h2>Waktu ramai</h2>
          {report.hours.length ? (
            <>
              <BarChart data={report.hours} integer format={(v) => String(Math.round(v))} valueLabel={(v) => `${v} transaksi`} minBar={44} />
              <p className="chart-foot">Paling ramai: <b style={{ color: 'var(--ink)' }}>{report.busiest.label}–{String(report.busiest.key + 2).padStart(2, '0')}.00</b> ({report.busiest.value} transaksi). Jam pada data awal adalah contoh.</p>
            </>
          ) : (
            <div className="chart-empty">{report.count ? 'Data Excel hanya mencatat tanggal, bukan jam transaksi' : 'Belum ada data waktu transaksi'}</div>
          )}
        </div>
        <div className="card card-pad">
          <h2>Metode bayar</h2>
          {hasData ? (
            <>
              <div className="paybar" role="img" aria-label={METHODS.map((m) => `${m} ${pay(m)} persen`).join(', ')}>
                {METHODS.map((m) => <i key={m} className={`p-${m}`} style={{ width: `${(report.byMethod[m] / report.total) * 100}%` }} />)}
              </div>
              <div className="pay-legend">
                {METHODS.map((m) => (
                  <div key={m}><span className="sw" style={{ background: m === 'Tunai' ? 'var(--brand)' : m === 'QRIS' ? 'var(--accent)' : '#c5c7cd' }} />{m}<b>{pay(m)}% · {rupiah(report.byMethod[m])}</b></div>
                ))}
              </div>
            </>
          ) : (
            <div className="chart-empty">Belum ada data</div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 8 }}>
        <div className="card-pad" style={{ paddingBottom: 4 }}><h2>Riwayat transaksi</h2></div>
        {!hasData ? (
          <EmptyState title="Belum ada transaksi pada periode ini">Pilih periode lain untuk melihat data.</EmptyState>
        ) : (
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table className="table rtable">
              <thead>
                <tr>
                  <th>No</th><th>Tanggal</th><th>ID Transaksi</th><th>ID Menu</th><th>Nama Menu</th><th>Kategori</th>
                  <th>Jumlah</th><th>Harga Satuan (Rp)</th><th>Total(Rp)</th><th>Metode Pembayaran</th><th>Yang Melayani</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.slice(0, limit).map(({ order, item, no }) => {
                  const menuItem = menuById.get(item.menuId);
                  const date = new Date(order.paidAt);
                  const dateLabel = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                  return (
                    <tr key={`${order.id}-${item.menuId}`}>
                      <td data-label="No">{no}</td>
                      <td data-label="Tanggal" className="nowrap">{dateLabel}</td>
                      <td data-label="ID Transaksi" className="cell-main mono nowrap">
                        <button className="btn btn-ghost btn-sm mono" onClick={() => navigate(`/nota/${order.id}`)}>{order.code}</button>
                      </td>
                      <td data-label="ID Menu" className="mono">{item.menuCode || menuItem?.kode || '-'}</td>
                      <td data-label="Nama Menu" className="items-cell">{item.name}</td>
                      <td data-label="Kategori">{item.category || menuItem?.kategori || '-'}</td>
                      <td data-label="Jumlah">{item.qty}</td>
                      <td data-label="Harga Satuan (Rp)">{rupiah(item.price)}</td>
                      <td data-label="Total(Rp)" className="num"><b>{rupiah(item.price * item.qty)}</b></td>
                      <td data-label="Metode Pembayaran">{order.paymentMethod}</td>
                      <td data-label="Yang Melayani">{order.cashier || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {tableRows.length > limit && (
          <div className="no-print" style={{ padding: 14, textAlign: 'center', borderTop: '1px solid var(--line)' }}>
            <button className="btn btn-sm" onClick={() => setLimit((l) => l + PAGE)}>Tampilkan lebih banyak ({tableRows.length - limit})</button>
          </div>
        )}
      </div>
      <p className="note">Kolom dan data transaksi awal mengikuti sheet Data Transaksi. Hanya transaksi yang sudah dibayar yang dihitung.</p>

      {exportOpen && (
        <Modal title="Cetak / Unduh Laporan" onClose={() => setExportOpen(false)}>
          <p className="muted">Periode: {label} · {report.count} transaksi · {rupiah(report.total)}</p>
          <button className="btn btn-lg btn-block" onClick={print}>Cetak / simpan PDF</button>
          <button className="btn btn-lg btn-block" onClick={downloadCsv} disabled={!hasData}>Unduh CSV (bisa dibuka di Excel)</button>
        </Modal>
      )}
    </>
  );
}
