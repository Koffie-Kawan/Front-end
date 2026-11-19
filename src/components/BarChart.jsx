import { compactRupiah } from '../utils/format';

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * p;
}

/** Grafik batang ringan tanpa library. data: [{key,label,title,value}] */
export default function BarChart({ data, format = compactRupiah, valueLabel = (v) => v, minBar = 30, integer = false }) {
  const maxVal = Math.max(...data.map((d) => d.value), 0);
  let top = niceMax(maxVal);
  if (integer) top = Math.max(3, Math.ceil(top / 3) * 3);
  const minW = Math.max(260, data.length * minBar + 8);
  const showVals = data.length <= 14;
  return (
    <div className="chart">
      <div className="chart-scroll">
        <div style={{ minWidth: minW + 46 }}>
          <div className="chart-plot" style={{ minWidth: minW }}>
            <div className="chart-grid">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} style={{ top: `${(i / 3) * 100}%` }}>
                  <span>{format(top * (1 - i / 3))}</span>
                </i>
              ))}
            </div>
            <div className="chart-bars">
              {data.map((d) => (
                <div key={d.key} className={`bar ${d.value === maxVal && maxVal > 0 ? 'max' : ''}`} title={`${d.title || d.label}: ${valueLabel(d.value)}`}>
                  {showVals && d.value > 0 && <span className="bar-val">{format(d.value)}</span>}
                  <div className="bar-fill" style={{ transform: `scaleY(${d.value / top})` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="chart-x" style={{ minWidth: minW }}>
            {data.map((d) => (
              <span key={d.key}>{d.label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
