import { escapeHtml } from './utils.js';

// Horizontal cubic handles keep every segment inside the two data values.
export function curveGeometry(values, width = 360, height = 90, inset = 8) {
  const clean = values.map(value => Math.max(0, Number(value) || 0));
  const max = Math.max(1, ...clean);
  const points = clean.map((value,index) => ({x: clean.length > 1 ? index * width / (clean.length - 1) : width / 2, y: height - inset - value / max * (height - inset * 2), value}));
  let line = points.length ? `M ${points[0].x} ${points[0].y}` : '';
  points.slice(1).forEach((point,index) => { const prev=points[index]; const middle=(prev.x+point.x)/2; line += ` C ${middle} ${prev.y}, ${middle} ${point.y}, ${point.x} ${point.y}`; });
  return { points, line, area: points.length ? `${line} L ${points.at(-1).x} ${height} L ${points[0].x} ${height} Z` : '' };
}

/** Ordonnée de la courbe à l'abscisse x (même tracé que curveGeometry : poignées horizontales). */
function curveYAt(points, x) {
  if (x <= points[0].x) return points[0].y;
  if (x >= points.at(-1).x) return points.at(-1).y;
  const index = Math.max(1, points.findIndex(point => point.x >= x));
  const from = points[index - 1], to = points[index], middle = (from.x + to.x) / 2;
  const bezier = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;
  let low = 0, high = 1;
  for (let step = 0; step < 24; step++) { const t = (low + high) / 2; if (bezier(t, from.x, middle, middle, to.x) < x) low = t; else high = t; }
  return bezier((low + high) / 2, from.y, from.y, to.y, to.y);
}

/**
 * Position verticale d'une étiquette de valeur : au-dessus du point le plus haut de la courbe sous toute
 * la largeur de l'étiquette, pour qu'elle ne touche jamais le tracé (creux serré, pente raide, écran étroit).
 */
function labelTop(points, point, text, width, renderedWidth) {
  const half = (8 + 3.5 * text.length) * width / renderedWidth;
  let top = point.y;
  for (let step = -4; step <= 4; step++) top = Math.min(top, curveYAt(points, point.x + half * step / 4));
  return top;
}
const LABEL_WIDTHS = { narrow: 260, wide: 560 }; // largeurs rendues de référence, en pixels (voir .line-chart-wrap)

export function lineChartSvg(series, { compact = false, label = 'Évolution des DUT', format = (v) => v } = {}) {
  const width = compact ? 360 : 640, height = compact ? 75 : 200;
  const g = curveGeometry(series.map(p=>p.count),width,height,compact?12:22);
  const description = `${label} : ${series.map(p=>`${p.label} ${format(p.count)}`).join(', ')}`;
  return `<svg class="${compact?'sparkline':'trend-chart'}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(description)}">
    ${compact?'': [0,1,2,3].map(i=>`<line class="chart-gridline" x1="0" x2="${width}" y1="${22+i*52}" y2="${22+i*52}"/>`).join('')}
    <path class="chart-area" d="${g.area}"/><path class="chart-stroke" pathLength="1" d="${g.line}"/>
    ${compact?'':g.points.map((p,i)=>`<circle class="chart-point" cx="${p.x}" cy="${p.y}" r="4"><title>${escapeHtml(series[i].label)} : ${p.value} DUT</title></circle>`).join('')}
  </svg>${compact?'':`<div class="chart-labels" aria-hidden="true">${g.points.map(p=>{
    const text=String(format(p.value));
    const pct=renderedWidth=>(labelTop(g.points,p,text,width,renderedWidth)/height*100).toFixed(2);
    return `<span style="left:${(p.x/width*100).toFixed(2)}%;--label-top:${pct(LABEL_WIDTHS.narrow)}%;--label-top-wide:${pct(LABEL_WIDTHS.wide)}%">${escapeHtml(text)}</span>`;
  }).join('')}</div>`}`;
}
