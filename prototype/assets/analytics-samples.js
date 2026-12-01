/* 数据中心示例数据：按固定随机种子生成 2026-09-01 至 2026-11-30 的已付款订单和注册用户，三个数据页共用。
   统计口径：按支付时间统计；销售额 = 实付 − 已退款；待付款、未付款取消的订单不计入。 */
(function () {
  const START = '2026-09-01', END = '2026-11-30';
  const TYPES = { takeaway: '外卖', pickup: '自提', express: '快递', store: '到店' };
  const REASONS = ['商品质量问题', '少发漏发', '发错商品', '顾客不想要了', '配送超时', '其他'];
  // 商品与小程序商品目录一致；weight 越小卖得越少（精选款、和成分享装用来演示滞销）
  const PRODUCTS = [
    { id: 'xw-hecheng-classic', code: 'SP202608210018', name: '和成天下槟榔 · 经典装', category: '和成天下', price: 30, tiers: [[5, 25], [3, 27]], weight: 16 },
    { id: 'xw-hecheng-sharing', code: 'SP202608170014', name: '和成天下槟榔 · 分享装', category: '和成天下', price: 50, weight: 0.15 },
    { id: 'xw-gouqi-classic', code: 'SP202608190026', name: '枸杞槟榔 · 经典装', category: '枸杞槟榔', price: 20, weight: 6 },
    { id: 'xw-gouqi-sharing', code: 'SP202608150008', name: '枸杞槟榔 · 分享装', category: '枸杞槟榔', price: 30, weight: 5 },
    { id: 'xw-kouweiwang-classic', code: 'SP202608200031', name: '口味王槟榔 · 经典装', category: '口味王', price: 20, weight: 9 },
    { id: 'xw-kouweiwang-sharing', code: 'SP202608180019', name: '口味王槟榔 · 分享装', category: '口味王', price: 30, weight: 8 },
    { id: 'xw-classic', code: 'SP202608160011', name: '湘旺槟榔 · 经典款', category: '湘旺槟榔', price: 10, tiers: [[3, 8]], weight: 14 },
    { id: 'xw-select', code: 'SPXW000002', name: '湘旺槟榔 · 精选款', category: '湘旺槟榔', price: 20, weight: 0.08 },
    { id: 'xw-sharing', code: 'SPXW000003', name: '湘旺槟榔 · 分享装', category: '湘旺槟榔', price: 30, weight: 7 },
    { id: 'xw-gift', code: 'SPXW000004', name: '湘旺槟榔 · 礼盒装', category: '湘旺槟榔', price: 50, weight: 4 }
  ];
  const NAMES = ['南风知意', '栗子同学', '圆点计划', '阿槟', '湘味小王', '晚风', '山茶', '橘子汽水', '老周', '小满', '芙蓉街', '岳麓客', '星城', '阿杰', '糖糖', '大刘', '麓山', '小鹿', '一只猫', '老陈'];

  let seed = 20261130;
  const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (list, weight) => { const total = list.reduce((s, x) => s + weight(x), 0); let r = rand() * total; return list.find(x => (r -= weight(x)) <= 0) || list[list.length - 1]; };
  const pad = n => String(n).padStart(2, '0');
  const dayStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return dayStr(d); };
  const days = (from, to) => { const list = []; for (let d = from; d <= to; d = addDays(d, 1)) list.push(d); return list; };
  const HOUR_WEIGHT = [1, .5, .3, .2, .1, .1, .3, .8, 1.5, 2.2, 3, 4.5, 5.5, 4.5, 3, 2.6, 2.8, 3.6, 5, 6, 6.5, 6, 4.5, 2.5];
  const unitPrice = (p, qty) => (p.tiers || []).find(([min]) => qty >= min)?.[1] ?? p.price;

  // 用户：已知的 3 位示例用户 + 每天新注册的用户
  const users = [
    { id: 'U1000754', name: '南风知意', registeredAt: '2026-08-12', active: 6 },
    { id: 'U1000421', name: '栗子同学', registeredAt: '2026-09-03', active: 7 },
    { id: 'U1000186', name: '圆点计划', registeredAt: '2026-09-21', active: 5 }
  ];
  const orders = [];
  days(START, END).forEach((day, i) => {
    const weekend = [0, 6].includes(new Date(day + 'T00:00:00').getDay());
    const newCount = Math.round(3 + i * 0.06 + rand() * 5 + (weekend ? 3 : 0));
    for (let k = 0; k < newCount; k++) users.push({ id: 'U2' + String(users.length).padStart(6, '0'), name: NAMES[Math.floor(rand() * NAMES.length)], registeredAt: day, active: rand() < 0.35 ? 0 : 0.4 + rand() * 2.2 });
    const pool = users.filter(u => u.registeredAt <= day && u.active > 0);
    const count = Math.round(12 + i * 0.13 + rand() * 7 + (weekend ? 6 : 0));
    for (let k = 0; k < count; k++) {
      const user = pick(pool, u => u.active * (u.registeredAt === day ? 3 : 1));
      const type = pick(Object.keys(TYPES), t => ({ takeaway: 5, pickup: 2, express: 3, store: 4 })[t]);
      const hour = pick(HOUR_WEIGHT.map((w, h) => ({ w, h })), x => x.w).h;
      const lineCount = rand() < 0.6 ? 1 : rand() < 0.75 ? 2 : 3, lines = [];
      while (lines.length < lineCount) {
        const p = pick(PRODUCTS, x => x.weight); if (lines.some(l => l.id === p.id)) continue;
        const qty = p.tiers && rand() < 0.45 ? 3 + Math.floor(rand() * 4) : 1 + Math.floor(rand() * 2);
        lines.push({ id: p.id, qty, price: unitPrice(p, qty) });
      }
      if (type === 'express' && lines.reduce((s, l) => s + l.qty, 0) < 5) lines[0].qty += 5 - lines.reduce((s, l) => s + l.qty, 0);
      lines.forEach(l => { l.price = unitPrice(PRODUCTS.find(p => p.id === l.id), l.qty); });
      const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const order = { day, hour, type, userId: user.id, lines, total, refund: 0, refundQty: {}, reason: '' };
      if (rand() < 0.06) {
        const full = rand() < 0.3, line = lines[0];
        order.reason = pick(REASONS, r => ({ 商品质量问题: 3, 少发漏发: 4, 发错商品: 1.5, 顾客不想要了: 2.5, 配送超时: 2, 其他: 1 })[r]);
        if (full) { order.refund = total; lines.forEach(l => { order.refundQty[l.id] = l.qty; }); }
        else { order.refund = line.price; order.refundQty[line.id] = 1; }
      }
      orders.push(order);
    }
  });
  const firstOrderDay = {};
  orders.forEach(o => { if (!firstOrderDay[o.userId] || o.day < firstOrderDay[o.userId]) firstOrderDay[o.userId] = o.day; });

  // 汇总某个日期范围（含首尾）的所有指标
  function query(from, to) {
    const list = orders.filter(o => o.day >= from && o.day <= to), dayList = days(from, to);
    const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
    const gross = sum(list, o => o.total), refund = sum(list, o => o.refund), sales = gross - refund;
    const buyerSet = new Set(list.map(o => o.userId));
    const daily = dayList.map(day => { const d = list.filter(o => o.day === day), g = sum(d, o => o.total), r = sum(d, o => o.refund); return { day, orders: d.length, sales: g - r, buyers: new Set(d.map(o => o.userId)).size, avg: d.length ? (g - r) / d.length : 0, refund: r, newUsers: users.filter(u => u.registeredAt === day).length }; });
    const hourly = Array.from({ length: 24 }, (_, h) => list.filter(o => o.hour === h).length);
    const byType = Object.keys(TYPES).map(key => { const t = list.filter(o => o.type === key); return { key, name: TYPES[key], orders: t.length, sales: sum(t, o => o.total - o.refund) }; });
    const products = PRODUCTS.map(p => {
      const rows = list.flatMap(o => o.lines.filter(l => l.id === p.id).map(l => ({ o, l })));
      const qty = sum(rows, r => r.l.qty), refundQty = sum(rows, r => r.o.refundQty[p.id] || 0);
      return { ...p, qty, amount: sum(rows, r => r.l.qty * r.l.price), buyers: new Set(rows.map(r => r.o.userId)).size, refundQty, refundRate: qty ? refundQty / qty : 0 };
    });
    const categories = [...new Set(PRODUCTS.map(p => p.category))].map(name => ({ name, amount: sum(products.filter(p => p.category === name), p => p.amount) })).sort((a, b) => b.amount - a.amount);
    const items = sum(list, o => sum(o.lines, l => l.qty));
    const reasons = REASONS.map(name => ({ name, count: list.filter(o => o.reason === name).length })).sort((a, b) => b.count - a.count);
    // 用户
    const newUsers = users.filter(u => u.registeredAt >= from && u.registeredAt <= to);
    const newBuyerIds = [...buyerSet].filter(id => firstOrderDay[id] >= from);
    const ordersByUser = {}; list.forEach(o => { (ordersByUser[o.userId] = ordersByUser[o.userId] || []).push(o); });
    const repeat = Object.values(ordersByUser).filter(l => l.length >= 2).length;
    const newSales = sum(list.filter(o => firstOrderDay[o.userId] >= from), o => o.total - o.refund);
    const top = Object.entries(ordersByUser).map(([id, l]) => ({ id, name: users.find(u => u.id === id).name, orders: l.length, sales: sum(l, o => o.total - o.refund), lastDay: l.map(o => o.day).sort().pop(), isNew: firstOrderDay[id] >= from })).sort((a, b) => b.sales - a.sales);
    return {
      from, to, gross, sales, refund, orders: list.length, buyers: buyerSet.size, avg: list.length ? sales / list.length : 0, refundRate: gross ? refund / gross : 0, refundOrders: list.filter(o => o.refund).length,
      daily, hourly, byType, products, categories, reasons, items, avgItems: list.length ? items / list.length : 0, multiShare: list.length ? list.filter(o => sum(o.lines, l => l.qty) >= 2).length / list.length : 0,
      newUsers: newUsers.length, newBuyers: newBuyerIds.length, oldBuyers: buyerSet.size - newBuyerIds.length, repeatRate: buyerSet.size ? repeat / buyerSet.size : 0,
      noOrder: newUsers.filter(u => !firstOrderDay[u.id]).length, newSales, oldSales: sales - newSales, top
    };
  }
  // 时间范围：今天 / 昨天 / 近 7 天 / 近 30 天；previous 为同样长度的上一个周期（用于环比）
  function range(key, from, to) {
    if (key === 'today') return [END, END];
    if (key === 'yesterday') return [addDays(END, -1), addDays(END, -1)];
    if (key === '7d') return [addDays(END, -6), END];
    if (key === '30d') return [addDays(END, -29), END];
    return [from < START ? START : from, to > END ? END : to];
  }
  function previous(from, to) { const n = days(from, to).length; return [addDays(from, -n), addDays(from, -1)]; }

  window.XWAnalytics = { START, END, TYPES, query, range, previous, days, addDays, users };
})();
