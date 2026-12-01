/* 数据中心共用：时间筛选条、折线图、柱状图、占比条、横向条形、CSV 导出。纯 SVG/HTML，不依赖图表库。
   配色：单系列用酒红；配送方式固定 外卖 #B5241F / 自提 #E5730F / 快递 #2b78c2（已做色弱区分校验）。 */
(function () {
  const BRAND = '#B5241F', TYPE_COLORS = { takeaway: '#B5241F', pickup: '#E5730F', express: '#2b78c2', store: '#3f8f6b' };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yuan = v => '¥' + Math.round(v).toLocaleString();
  const pct = v => (v * 100).toFixed(1) + '%';
  const count = v => Math.round(v).toLocaleString();

  const css = document.createElement('style');
  // 样式跟随 Ant Design 4 + 湘旺主题（xw-antd.css 的变量），缺变量时回落到湘旺色值
  css.textContent = `
  .range-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .range-bar .ant-picker-range{width:280px}
  .range-note{margin-left:auto;color:var(--xw-text-2,#8A8683);font-size:12px}
  .range-sync{display:flex;align-items:center;gap:8px;padding-left:12px;border-left:1px solid var(--xw-split,#F2F2F2);color:var(--xw-text-2,#8A8683);font-size:12px;white-space:nowrap}
  .refresh.ant-btn{width:28px;height:28px;padding:0;display:inline-grid;place-items:center;color:var(--ant-primary-color,#D9302A)}
  .refresh .anticon{font-size:14px}.refresh svg{width:14px;height:14px}
  .refresh.spin svg{animation:xw-spin .6s linear infinite}@keyframes xw-spin{to{transform:rotate(360deg)}}
  .kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}
  .kpi{padding:18px 20px;background:var(--xw-card,#FFFFFF);border:1px solid rgba(255,255,255,.9);border-radius:16px;box-shadow:0 8px 24px rgba(31,29,27,.06)}
  .kpi span{display:flex;align-items:center;color:var(--xw-text-2,#8A8683);font-size:14px;white-space:nowrap}
  .kpi b{display:block;margin-top:6px;font-size:26px;line-height:34px;font-weight:500;color:var(--xw-text,#1F1D1B);white-space:nowrap}
  .kpi small{display:block;margin-top:4px;font-size:12px;color:var(--xw-text-3,#B8B4B1);white-space:nowrap}
  .kpi small i{font-style:normal;font-weight:500}.kpi small i.up{color:var(--ant-success-color,#147a42)}.kpi small i.down{color:var(--ant-error-color,#D9302A)}
  .chart-body{position:relative}.chart-body svg{display:block;width:100%;height:auto;overflow:visible}
  .legend{display:flex;gap:16px;margin:0 0 8px;font-size:12px;color:var(--xw-text-2,#8A8683)}.legend i{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;vertical-align:1px}
  .chart-tip{position:fixed;z-index:1070;pointer-events:none;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.75);color:#fff;font-size:12px;line-height:20px;box-shadow:0 3px 6px -4px rgba(0,0,0,.12),0 6px 16px rgba(0,0,0,.08),0 9px 28px 8px rgba(0,0,0,.05);opacity:0;transition:opacity .08s;white-space:nowrap}
  .chart-tip.show{opacity:1}.chart-tip i{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%}
  .chart-tip.wrap{white-space:normal;max-width:280px}
  .share-bar{display:flex;gap:2px;height:12px;border-radius:6px;overflow:hidden}.share-bar span{display:block;min-width:2px}
  .share-rows{display:grid;gap:8px;margin-top:14px}.share-rows div{display:grid;grid-template-columns:14px 1fr auto 64px;gap:8px;align-items:center;font-size:14px;color:var(--xw-text,#1F1D1B)}.share-rows i{width:8px;height:8px;border-radius:50%}.share-rows em{font-style:normal;color:var(--xw-text-2,#8A8683);text-align:right}
  .hbars{display:grid;gap:12px}.hbar{display:grid;grid-template-columns:110px 1fr 130px;gap:12px;align-items:center;font-size:14px;color:var(--xw-text,#1F1D1B)}.hbar .track{height:8px;border-radius:4px;background:var(--xw-muted,#F2F2F2)}.hbar .fill{height:100%;border-radius:4px}.hbar b{font-weight:500;text-align:right;white-space:nowrap}
  .ant-table th[data-sort]{cursor:pointer;user-select:none}.ant-table th[data-sort]:hover{background:var(--xw-muted,#F2F2F2)}
  .ant-table th[data-sort]:after{content:"";display:inline-block;width:8px;height:12px;margin-left:6px;vertical-align:-1px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 12'%3E%3Cpath d='M4 0l4 5H0z' fill='%23bfbfbf'/%3E%3Cpath d='M4 12L0 7h8z' fill='%23bfbfbf'/%3E%3C/svg%3E") no-repeat center/8px 12px}
  .ant-table th.asc:after{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 12'%3E%3Cpath d='M4 0l4 5H0z' fill='%23811839'/%3E%3Cpath d='M4 12L0 7h8z' fill='%23bfbfbf'/%3E%3C/svg%3E")}
  .ant-table th.desc:after{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 12'%3E%3Cpath d='M4 0l4 5H0z' fill='%23bfbfbf'/%3E%3Cpath d='M4 12L0 7h8z' fill='%23811839'/%3E%3C/svg%3E")}
  .muted{color:var(--xw-text-3,#B8B4B1)}
  .info{display:inline-grid;place-items:center;width:14px;height:14px;margin-left:4px;border:1px solid var(--xw-text-3,#CCCCCC);border-radius:50%;color:var(--xw-text-3,#8A8683);font-size:10px;font-style:normal;font-weight:500;line-height:1;cursor:help;flex:none}.info:hover{border-color:var(--ant-primary-color,#D9302A);color:var(--ant-primary-color,#D9302A)}`;
  document.head.appendChild(css);

  const tip = document.createElement('div'); tip.className = 'chart-tip'; document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  function showTip(e, html) { tip.innerHTML = html; tip.classList.add('show'); const w = tip.offsetWidth; tip.style.left = Math.min(e.clientX + 14, innerWidth - w - 8) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; }
  const hideTip = () => tip.classList.remove('show', 'wrap');
  // 指标说明：带 data-tip 的 ⓘ 悬停显示口径
  const info = text => `<i class="info" data-tip="${esc(text)}">?</i>`;
  document.addEventListener('mouseover', e => { const t = e.target.closest('[data-tip]'); if (!t) return; const move = ev => { showTip(ev, esc(t.dataset.tip)); tip.classList.add('wrap'); }; move(e); t.onmousemove = move; t.onmouseleave = hideTip; });
  // 纵轴最大值取「整步长 × 格数」，刻度都是整数
  const niceMax = (v, ticks = 4) => { if (v <= 0) return ticks; const raw = v / ticks, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p * ticks; };
  const widthOf = el => Math.max(320, el.clientWidth - 32);
  const shortDay = d => d.slice(5).replace('-', '/');

  // 时间筛选：今天 / 昨天 / 近 7 天 / 近 30 天 / 自定义
  function rangeBar(el, initial, onChange) {
    const A = window.XWAnalytics;
    const reload = window.XWIcons ? XWIcons.get('reload') : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 4v5h-5"/></svg>';
    el.innerHTML = `<div class="range-bar"><div class="ant-segmented range-seg"><div class="ant-segmented-group">${[['today', '今天'], ['yesterday', '昨天'], ['7d', '近 7 天'], ['30d', '近 30 天'], ['custom', '自定义']].map(([k, t]) => `<label class="ant-segmented-item" data-range="${k}"><div class="ant-segmented-item-label">${t}</div></label>`).join('')}</div></div><div class="ant-picker ant-picker-range range-dates" data-date-only hidden><div class="ant-picker-input"><input type="date" data-from min="${A.START}" max="${A.END}" aria-label="开始日期"></div><div class="ant-picker-range-separator"><span class="ant-picker-separator">至</span></div><div class="ant-picker-input"><input type="date" data-to min="${A.START}" max="${A.END}" aria-label="结束日期"></div></div><span class="range-note"></span><span class="range-sync"><span data-synced></span><button class="ant-btn ant-btn-icon-only refresh" type="button" data-refresh aria-label="刷新数据" title="刷新数据">${reload}</button></span></div>`;
    const from = el.querySelector('[data-from]'), to = el.querySelector('[data-to]'), dates = el.querySelector('.range-dates');
    function apply(key) {
      current = key;
      el.querySelectorAll('[data-range]').forEach(b => b.classList.toggle('ant-segmented-item-selected', b.dataset.range === key));
      dates.hidden = key !== 'custom';
      if (key === 'custom' && !from.value) { const [f, t] = A.range('30d'); from.value = f; to.value = t; }
      const [f, t] = key === 'custom' ? A.range('custom', from.value <= to.value ? from.value : to.value, from.value <= to.value ? to.value : from.value) : A.range(key);
      el.querySelector('.range-note').textContent = (f === t ? f : f + ' 至 ' + t) + ' · 按支付时间统计';
      onChange(f, t, key);
    }
    // 数据更新时间：定时任务今天的数据每 10 分钟汇总一次；点刷新立即重新汇总，1 分钟内只能点一次
    const pad = n => String(n).padStart(2, '0'), stamp = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
    let synced = new Date(); synced.setMinutes(Math.floor(synced.getMinutes() / 10) * 10); let lastClick = 0, current = initial;
    const showSync = () => { el.querySelector('[data-synced]').textContent = '数据更新于 ' + stamp(synced); };
    el.querySelector('[data-refresh]').onclick = e => {
      const btn = e.currentTarget, toastEl = document.getElementById('toast');
      // 提示优先用 Ant Design 全局提示（XWAnt.message），旧页面回落到 #toast
      const say = (text, type) => { if (window.XWAnt) return XWAnt.message(text, type); if (!toastEl) return; toastEl.textContent = text; toastEl.classList.add('show'); setTimeout(() => toastEl.classList.remove('show'), 1600); };
      if (Date.now() - lastClick < 60000) return say('1 分钟内只能刷新一次', 'warning');
      lastClick = Date.now(); btn.classList.add('spin');
      setTimeout(() => { btn.classList.remove('spin'); synced = new Date(); showSync(); apply(current); say('数据已刷新'); }, 600);
    };
    showSync();
    el.querySelector('.range-seg').onclick = e => { const b = e.target.closest('[data-range]'); if (b) apply(b.dataset.range); };
    from.onchange = to.onchange = () => apply('custom');
    apply(initial);
  }
  // 指标卡：value 当前值，prev 上一周期值，fmt 格式化；lowerIsBetter 时下降显示为绿色
  function kpi(label, value, prev, fmt, lowerIsBetter, tipText) {
    let delta = '<span class="muted">上一周期无数据</span>';
    if (prev) { const r = (value - prev) / prev, good = lowerIsBetter ? r <= 0 : r >= 0; delta = `较上一周期 <i class="${good ? 'up' : 'down'}">${r >= 0 ? '↑' : '↓'} ${Math.abs(r * 100).toFixed(1)}%</i>`; }
    return `<div class="kpi"><span>${label}${tipText ? info(tipText) : ''}</span><b>${fmt(value)}</b><small>${delta}</small></div>`;
  }
  // 折线图：series [{name,color,values}]；≥2 条线时显示图例；悬停竖线 + 提示
  function line(el, { labels, series, fmt, height = 260 }) {
    const W = widthOf(el), H = height, L = 56, R = 12, T = 12, B = 28, max = niceMax(Math.max(1, ...series.flatMap(s => s.values)));
    const x = i => labels.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (labels.length - 1), y = v => T + (1 - v / max) * (H - T - B);
    const grid = [0, .25, .5, .75, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${y(max * f)}" y2="${y(max * f)}" stroke="#EEEEEE"/><text x="${L - 8}" y="${y(max * f) + 4}" text-anchor="end" font-size="11" fill="#8A8683">${fmt(max * f)}</text>`).join('');
    const step = Math.max(1, Math.ceil(labels.length / 10));
    const xl = labels.map((d, i) => i % step === 0 || i === labels.length - 1 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#8A8683">${esc(d)}</text>` : '').join('');
    const paths = series.map(s => `<polyline points="${s.values.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` + (labels.length <= 31 ? s.values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${labels.length <= 8 ? 4 : 2.5}" fill="${s.color}" stroke="#FFFFFF" stroke-width="2"/>`).join('') : '')).join('');
    const legend = series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
    el.innerHTML = `${legend}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.map(s => s.name).join('、'))}趋势">${grid}${xl}${paths}<line class="cross" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="#1F1D1B" stroke-opacity=".25" visibility="hidden"/><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/></svg>`;
    const svg = el.querySelector('svg'), cross = svg.querySelector('.cross');
    svg.onmousemove = e => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
      const i = Math.max(0, Math.min(labels.length - 1, Math.round(labels.length === 1 ? 0 : (px - L) / ((W - L - R) / (labels.length - 1)))));
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
      showTip(e, `<b>${esc(labels[i])}</b><br>` + series.map(s => `<i style="background:${s.color}"></i>${esc(s.name)}　${fmt(s.values[i])}`).join('<br>'));
    };
    svg.onmouseleave = () => { cross.setAttribute('visibility', 'hidden'); hideTip(); };
  }
  // 柱状图（单系列）：悬停单根柱子显示数值
  function bars(el, { labels, values, fmt, color = BRAND, height = 220, name = '' }) {
    const W = widthOf(el), H = height, L = 48, R = 8, T = 10, B = 26, max = niceMax(Math.max(1, ...values), 2), n = values.length, slot = (W - L - R) / n, bw = Math.max(4, slot - 6);
    const y = v => T + (1 - v / max) * (H - T - B);
    const grid = [0, .5, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${y(max * f)}" y2="${y(max * f)}" stroke="#EEEEEE"/><text x="${L - 6}" y="${y(max * f) + 4}" text-anchor="end" font-size="11" fill="#8A8683">${fmt(max * f)}</text>`).join('');
    const marks = values.map((v, i) => { const h = Math.max(v ? 2 : 0, H - B - y(v)), bx = L + i * slot + (slot - bw) / 2; return `<g data-i="${i}"><rect x="${L + i * slot}" y="${T}" width="${slot}" height="${H - T - B}" fill="transparent"/><path d="M${bx},${H - B} v${-Math.max(0, h - 3)} q0,-3 3,-3 h${bw - 6} q3,0 3,3 v${Math.max(0, h - 3)} z" fill="${color}"/></g>`; }).join('');
    const xl = labels.map((t, i) => n <= 24 || i % 2 === 0 ? `<text x="${L + i * slot + slot / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#8A8683">${esc(t)}</text>` : '').join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}">${grid}${marks}${xl}</svg>`;
    el.querySelectorAll('[data-i]').forEach(g => { g.onmousemove = e => { g.querySelector('path').setAttribute('opacity', '.8'); showTip(e, `<b>${esc(labels[g.dataset.i])}</b><br>${esc(name)}　${fmt(values[g.dataset.i])}`); }; g.onmouseleave = () => { g.querySelector('path').removeAttribute('opacity'); hideTip(); }; });
  }
  // 占比条：items [{name,value,color}]，下方逐行列出数值和占比
  function share(el, { items, fmt }) {
    const total = items.reduce((s, x) => s + x.value, 0) || 1;
    el.innerHTML = `<div class="share-bar">${items.map(x => `<span style="flex:${x.value || 0.0001};background:${x.color}" title="${esc(x.name)} ${fmt(x.value)}（${pct(x.value / total)}）"></span>`).join('')}</div><div class="share-rows">${items.map(x => `<div><i style="background:${x.color}"></i><span>${esc(x.name)}</span><b style="font-weight:500">${fmt(x.value)}</b><em>${pct(x.value / total)}</em></div>`).join('')}</div>`;
  }
  // 横向条形（单系列，按数值降序）
  function hbars(el, { items, fmt, color = BRAND, total }) {
    const max = Math.max(1, ...items.map(x => x.value)), sum = total || items.reduce((s, x) => s + x.value, 0) || 1;
    el.innerHTML = `<div class="hbars">${items.map(x => `<div class="hbar"><span>${esc(x.name)}</span><div class="track"><div class="fill" style="width:${x.value / max * 100}%;background:${color}"></div></div><b>${fmt(x.value)} <small class="muted">${pct(x.value / sum)}</small></b></div>`).join('')}</div>`;
  }
  // 分页：rows 全部数据，render(当前页数据)；每页条数可切换。引入了 xw-admin-shell.js 时用 Ant Design 分页（容器用 <ul>）
  function pager(el, rows, render, size = 10) {
    if (window.XWAnt) return XWAnt.pager(el, rows, render, size);
    let page = 1;
    function draw() {
      const pages = Math.max(1, Math.ceil(rows.length / size)); page = Math.min(page, pages);
      render(rows.slice((page - 1) * size, page * size));
      const nums = Array.from({ length: pages }, (_, i) => i + 1).filter(n => n === 1 || n === pages || Math.abs(n - page) <= 2);
      el.innerHTML = `<span class="total">共 ${rows.length} 条</span><select aria-label="每页条数">${[10, 20, 50].map(n => `<option value="${n}" ${n === size ? 'selected' : ''}>${n} 条/页</option>`).join('')}</select><button data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="上一页">‹</button>${nums.map((n, i) => (i && n - nums[i - 1] > 1 ? '<span>…</span>' : '') + `<button data-p="${n}" class="${n === page ? 'on' : ''}">${n}</button>`).join('')}<button data-p="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="下一页">›</button>`;
    }
    el.onclick = e => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) { page = Number(b.dataset.p); draw(); } };
    el.onchange = e => { size = Number(e.target.value); page = 1; draw(); };
    draw();
  }
  // 导出 CSV（Excel 可直接打开）
  function csv(filename, rows) {
    const text = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
  }
  // 表头排序：点一次降序、再点升序
  function sortable(table, onSort) {
    table.querySelector('thead').onclick = e => {
      const th = e.target.closest('th[data-sort]'); if (!th) return;
      const dir = th.classList.contains('desc') ? 'asc' : 'desc';
      table.querySelectorAll('th[data-sort]').forEach(x => x.classList.remove('asc', 'desc')); th.classList.add(dir);
      onSort(th.dataset.sort, dir);
    };
  }

  window.XWCharts = { BRAND, TYPE_COLORS, yuan, pct, count, shortDay, esc, rangeBar, kpi, info, pager, line, bars, share, hbars, csv, sortable };
})();
