/* 湘旺槟榔订单示例数据：小程序「我的订单 / 订单详情」和后台「订单列表 / 订单详情」共用。
   订单状态变化（支付、取消、确认收货、发货、后台标记退款）写入 localStorage，四个页面读同一份。 */
(function () {
  const KEY = 'xw-orders-patches-v2';
  // 演示当前时间：示例订单都在 2026-11-30 下午，原型按 2026-11-30 15:40 算（电脑时间更晚时用电脑时间），正式环境用服务器当前时间
  const DEMO_NOW = '2026-11-30 15:40';
  const STORE = { name: '湘旺槟榔五一大道店', address: '湖南省长沙市芙蓉区五一大道 88 号', phone: '0731-8488 6688', hours: '09:00–22:00' };

  // 配送方式
  // store 到店：后台「到店收银」录入的门店现场购买，收款即完成，没有配送和取货
  const TYPES = { takeaway: '外卖', pickup: '自提', express: '快递', store: '到店' };
  // 订单状态只表示履约进度；退款不是状态，是挂在订单上的退款记录（order.refunds）
  const STATUS = { pending: '待付款', delivering: '配送中', ready: '待自提', paid: '待发货', shipped: '待收货', completed: '已完成', canceled: '已取消' };
  // 每种配送方式的状态页签（all 为全部）
  const TABS = {
    takeaway: ['all', 'pending', 'delivering', 'completed', 'canceled'],
    pickup: ['all', 'pending', 'ready', 'completed', 'canceled'],
    express: ['all', 'pending', 'paid', 'shipped', 'completed', 'canceled'],
    store: ['all', 'completed', 'canceled']
  };
  // 状态色调：warn 暖橙（待付款），brand 酒红（处理中），muted 次要文字色（结束态）
  const TONE = { pending: 'warn', delivering: 'brand', ready: 'brand', paid: 'brand', shipped: 'brand', completed: 'muted', canceled: 'muted' };
  // 退款原因（必填）
  const REFUND_REASONS = ['商品质量问题', '少发漏发', '发错商品', '顾客不想要了', '配送超时', '其他'];

  // 商品与单价对齐 assets/sku-pricing.js 的商品目录（阶梯价按成交价记录）
  const P = {
    hecheng: { id: 'xw-hecheng-classic', sku: 'SP202608210018', name: '和成天下槟榔 · 经典装', spec: '30g / 单包', image: 'areca-hecheng.svg', price: 30 },
    kouweiwang: { id: 'xw-kouweiwang-sharing', sku: 'SP202608180019', name: '口味王槟榔 · 分享装', spec: '50g / 单包', image: 'areca-kouweiwang.svg', price: 30 },
    gouqi: { id: 'xw-gouqi-sharing', sku: 'SP202608150008', name: '枸杞槟榔 · 分享装', spec: '30g / 2包装', image: 'areca-gouqi.svg', price: 30 },
    gift: { id: 'xw-gift', sku: 'SPXW000004', name: '湘旺槟榔 · 礼盒装', spec: '礼盒装', image: 'areca-gift.svg', price: 50 },
    sharing: { id: 'xw-sharing', sku: 'SPXW000003', name: '湘旺槟榔 · 分享装', spec: '分享装', image: 'areca-sharing.svg', price: 30 },
    classic: { id: 'xw-classic', sku: 'SP202608160011', name: '湘旺槟榔 · 经典款', spec: '单包', image: 'areca-classic.svg', price: 10 }
  };
  const item = (key, qty, price) => Object.assign({}, P[key], { qty, price: price == null ? P[key].price : price });
  const users = {
    zhou: { id: 'U1000754', name: '南风知意', phone: '18673915312' },
    chen: { id: 'U1000421', name: '栗子同学', phone: '17712849086' },
    lin: { id: 'U1000186', name: '圆点计划', phone: '15867243021' }
  };
  const near = { name: '周南', phone: '18673915312', address: '湖南省长沙市芙蓉区解放西路 168 号 2 栋 1202 室' };
  const near2 = { name: '陈栗', phone: '17712849086', address: '湖南省长沙市天心区黄兴南路 99 号 6 楼' };
  const far = { name: '林圆', phone: '15867243021', address: '广东省深圳市南山区科苑路 15 号 A 座 1806 室' };
  const far2 = { name: '陈栗', phone: '17712849086', address: '江苏省南京市鼓楼区中山北路 105 号 2 单元 901 室' };

  const SAMPLES = [
    // ---------- 外卖 ----------
    { no: '20261130770054', type: 'takeaway', status: 'pending', user: users.zhou, receiver: near, items: [item('classic', 3, 8), item('gouqi', 1)], createdAt: '2026-11-30 15:12', buyerNote: '到楼下打电话。' },
    { no: '20261130789093', type: 'takeaway', status: 'delivering', user: users.chen, receiver: near2, items: [item('kouweiwang', 2)], createdAt: '2026-11-30 14:20', paidAt: '2026-11-30 14:21', eta: '15:05', buyerNote: '' },
    { no: '20261129796088', type: 'takeaway', status: 'completed', user: users.zhou, receiver: near, items: [item('hecheng', 2), item('sharing', 1)], createdAt: '2026-11-29 20:02', paidAt: '2026-11-29 20:03', completedAt: '2026-11-29 20:41', buyerNote: '', refunds: [{ no: 'TK20261130880060', items: [{ name: "和成天下槟榔 · 经典装", qty: 1 }], amount: 30, reason: '少发漏发', note: '顾客反馈少送 1 包', at: '2026-11-30 10:20', operator: 'admin' }] },
    { no: '20261128860904', type: 'takeaway', status: 'canceled', user: users.chen, receiver: near2, items: [item('gouqi', 2)], createdAt: '2026-11-28 18:40', canceledAt: '2026-11-28 19:10', cancelReason: '超时未付款，系统自动取消', buyerNote: '' },
    { no: '20261127413986', type: 'takeaway', status: 'canceled', user: users.zhou, receiver: near, items: [item('gift', 1)], createdAt: '2026-11-27 12:16', paidAt: '2026-11-27 12:17', canceledAt: '2026-11-27 12:45', cancelReason: '已全额退款', statusBeforeRefund: 'delivering', buyerNote: '', refunds: [{ no: 'TK20261127203464', items: [{ name: "湘旺槟榔 · 礼盒装", qty: 1 }], amount: 50, reason: '其他', note: '门店礼盒缺货，与顾客电话沟通后退款', at: '2026-11-27 12:45', operator: 'admin' }] },
    { no: '20261130356817', type: 'takeaway', status: 'delivering', user: users.lin, receiver: { name: '林圆', phone: '15867243021', address: '湖南省长沙市开福区湘江中路 2 号 3 栋 702 室' }, items: [item('classic', 4, 8), item('gift', 1)], createdAt: '2026-11-30 15:08', paidAt: '2026-11-30 15:09', buyerNote: '放门卫室就行，到了打电话。' },
    // ---------- 自提 ----------
    { no: '20261130943194', type: 'pickup', status: 'pending', user: users.lin, pickup: { name: '林圆', phone: '15867243021' }, items: [item('sharing', 2)], createdAt: '2026-11-30 15:20', buyerNote: '' },
    { no: '20261130871281', type: 'pickup', status: 'ready', user: users.chen, pickup: { name: '陈栗', phone: '17712849086', code: '6831' }, items: [item('hecheng', 3, 27), item('kouweiwang', 1)], createdAt: '2026-11-30 11:05', paidAt: '2026-11-30 11:06', buyerNote: '下午 5 点左右到店。', remark: '老顾客，多送两个手提袋' },
    { no: '20261126466190', type: 'pickup', status: 'completed', user: users.zhou, pickup: { name: '周南', phone: '18673915312', code: '2457' }, items: [item('gift', 2)], createdAt: '2026-11-26 09:30', paidAt: '2026-11-26 09:31', completedAt: '2026-11-26 17:48', buyerNote: '' },
    { no: '20261125448435', type: 'pickup', status: 'canceled', user: users.lin, pickup: { name: '林圆', phone: '15867243021' }, items: [item('gouqi', 1)], createdAt: '2026-11-25 21:14', canceledAt: '2026-11-25 21:20', cancelReason: '买家取消订单', buyerNote: '' },
    { no: '20261124159816', type: 'pickup', status: 'canceled', user: users.chen, pickup: { name: '陈栗', phone: '17712849086', code: '9306' }, items: [item('kouweiwang', 2)], createdAt: '2026-11-24 10:02', paidAt: '2026-11-24 10:03', canceledAt: '2026-11-24 16:30', cancelReason: '已全额退款', statusBeforeRefund: 'ready', buyerNote: '', refunds: [{ no: 'TK20261124316160', items: [{ name: "口味王槟榔 · 分享装", qty: 2 }], amount: 60, reason: '顾客不想要了', note: '顾客临时有事无法到店', at: '2026-11-24 16:30', operator: '王店长' }] },
    // ---------- 快递 ----------
    { no: '20261130808247', type: 'express', status: 'pending', user: users.lin, receiver: far, items: [item('hecheng', 6, 25), item('sharing', 1)], createdAt: '2026-11-30 15:31', buyerNote: '' },
    { no: '20261129979763', type: 'express', status: 'paid', user: users.chen, receiver: far2, items: [item('gift', 2)], createdAt: '2026-11-29 16:08', paidAt: '2026-11-29 16:09', buyerNote: '送人的，不要放价格单。' },
    { no: '20261128194728', type: 'express', status: 'shipped', user: users.lin, receiver: far, items: [item('kouweiwang', 3), item('gouqi', 2)], createdAt: '2026-11-28 11:42', paidAt: '2026-11-28 11:43', logistics: { company: '顺丰速运', no: 'SF1438593027114', shippedAt: '2026-11-28 16:42' }, buyerNote: '' },
    { no: '20261120897702', type: 'express', status: 'completed', user: users.chen, receiver: far2, items: [item('gift', 1), item('hecheng', 5, 25)], createdAt: '2026-11-20 09:36', paidAt: '2026-11-20 09:37', logistics: { company: '中通快递', no: 'ZT7820195536201', shippedAt: '2026-11-20 15:10' }, completedAt: '2026-11-23 10:05', buyerNote: '', refunds: [{ no: 'TK20261123794680', items: [{ name: "湘旺槟榔 · 礼盒装", qty: 1 }], amount: 20, reason: '商品质量问题', note: '礼盒外包装压坏，部分退款', at: '2026-11-23 15:40', operator: '王店长' }] },
    { no: '20261122712432', type: 'express', status: 'canceled', user: users.lin, receiver: far, items: [item('sharing', 3)], createdAt: '2026-11-22 22:05', canceledAt: '2026-11-22 22:35', cancelReason: '超时未付款，系统自动取消', buyerNote: '' },
    { no: '20261121245902', type: 'express', status: 'canceled', user: users.chen, receiver: far2, items: [item('kouweiwang', 4)], createdAt: '2026-11-21 14:20', paidAt: '2026-11-21 14:21', canceledAt: '2026-11-21 17:02', cancelReason: '已全额退款', statusBeforeRefund: 'paid', buyerNote: '', refunds: [{ no: 'TK20261121101587', items: [{ name: "口味王槟榔 · 分享装", qty: 4 }], amount: 120, reason: '其他', note: '地址超出快递范围，无法发货', at: '2026-11-21 17:02', operator: 'admin' }] },
    // ---------- 到店（后台到店收银录入）----------
    { no: '20261130427212', type: 'store', status: 'completed', source: 'admin', payMethod: '线下收款', user: { id: '', name: '未关联用户', phone: '' }, items: [item('classic', 3, 8), item('hecheng', 1)], createdAt: '2026-11-30 14:02', paidAt: '2026-11-30 14:02', completedAt: '2026-11-30 14:02', buyerNote: '' },
    { no: '20261130277642', type: 'store', status: 'completed', source: 'admin', payMethod: '线上收款', user: users.zhou, items: [item('gift', 1)], createdAt: '2026-11-30 10:36', paidAt: '2026-11-30 10:36', completedAt: '2026-11-30 10:36', buyerNote: '' }
  ];

  // 补齐金额和操作记录
  SAMPLES.forEach((order) => {
    order.goodsTotal = order.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    order.deliveryFee = 0;
    order.discount = 0;
    order.total = order.goodsTotal;
    order.store = STORE;
    // 微信支付单号（微信支付回调的 transaction_id），付款后才有；商家备注后台随时可改，买家看不到
    if (order.paidAt && order.type !== 'store') order.payNo = '4200002620' + order.no + order.no.slice(-6);
    order.remark = order.remark || '';
    order.logs = [{ at: order.createdAt, operator: '买家', action: '提交订单' }];
    if (order.paidAt) order.logs.push({ at: order.paidAt, operator: '买家', action: '完成支付', detail: '微信支付 ¥' + order.total });
    if (order.logistics) order.logs.push({ at: order.logistics.shippedAt, operator: 'admin', action: '订单发货', detail: order.logistics.company + ' ' + order.logistics.no });
    if (order.completedAt) order.logs.push({ at: order.completedAt, operator: order.type === 'pickup' ? '王店长' : '买家', action: order.type === 'pickup' ? '核销取货码' : '确认收货' });
    if (order.canceledAt) order.logs.push({ at: order.canceledAt, operator: /系统/.test(order.cancelReason) ? '系统' : '买家', action: '取消订单', detail: order.cancelReason });
    if (order.type === 'store') order.logs = [{ at: order.createdAt, operator: 'admin', action: '到店收银', detail: order.payMethod + ' ¥' + order.total + '，已扣减库存' }];
    order.refunds = order.refunds || [];
    order.refunds.forEach((r) => order.logs.push({ at: r.at, operator: r.operator, action: '登记退款', detail: refundItemsText(r) + '，退款 ¥' + r.amount + '，原因：' + r.reason }));
    if (order.cancelReason === '已全额退款') order.logs = order.logs.filter((l) => !(l.action === '取消订单')).concat([{ at: order.canceledAt, operator: '系统', action: '订单取消', detail: '已全额退款' }]);
  });

  function readPatches() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function writePatches(patches) {
    try { localStorage.setItem(KEY, JSON.stringify(patches)); } catch (e) {}
  }
  // 后台录入的订单单独存一份，和示例订单合并展示（最新录入的在前）
  const CREATED_KEY = 'xw-orders-created-v1';
  function readCreated() { try { return JSON.parse(localStorage.getItem(CREATED_KEY)) || []; } catch (e) { return []; } }
  // 读取订单时顺带处理外卖自动送达：配送中满 N 小时（配送配置 autoDone，默认 2 小时，从付款时间算）自动变为已完成，记一条系统操作记录。
  // 正式环境由服务端定时任务处理；原型里示例订单按演示时间算，后台录入的订单按电脑当前时间算
  const ms = (t) => new Date(t.replace(' ', 'T')).getTime();
  function list() {
    const patches = readPatches(), hours = window.Delivery ? Delivery.read().autoDone : 2;
    let changed = false;
    const orders = readCreated().concat(SAMPLES).map((order) => {
      const o = Object.assign(structuredClone(order), patches[order.no] || {});
      if (o.type !== 'takeaway' || o.status !== 'delivering' || !o.paidAt) return o;
      const due = format(new Date(ms(o.paidAt) + hours * 36e5));
      if ((o.source === 'admin' ? now() : DEMO_NOW) < due) return o;
      const patch = { status: 'completed', completedAt: due, autoCompleted: true, logs: (o.logs || []).concat([{ at: due, operator: '系统', action: '自动确认送达', detail: '配送中满 ' + hours + ' 小时未确认，系统自动确认送达' }]) };
      patches[o.no] = Object.assign({}, patches[o.no] || {}, patch); changed = true;
      return Object.assign(o, patch);
    });
    if (changed) writePatches(patches);
    return orders;
  }
  // 录入订单：起始状态可选；非待付款视为已收款（payMethod：线上收款 / 线下收款）；扣减库存（正式环境由服务端扣减），计入数据中心
  // 编号规则：订单号 = 年月日 8 位 + 6 位随机数（如 20261130583920），退款单号前加 TK；随机数不暴露每天单量。
  // 与已有编号重复时重新生成（正式环境由数据库唯一索引保证，撞号有限次重试）
  function newNo(prefix, at, existing) {
    const day = at.slice(0, 10).replace(/-/g, '');
    for (let i = 0; i < 10; i++) {
      const no = prefix + day + String(Math.floor(Math.random() * 900000) + 100000);
      if (!existing.includes(no)) return no;
    }
    throw new Error('编号生成失败，请重试');
  }
  function create(input) {
    const at = now(), paid = input.status !== 'pending';
    const order = Object.assign({ buyerNote: '', remark: '', refunds: [] }, input, {
      no: newNo('', at, list().map((o) => o.no)),
      source: 'admin', createdAt: at, store: STORE, deliveryFee: Number(input.deliveryFee) || 0, discount: 0,
      goodsTotal: input.items.reduce((sum, i) => sum + i.price * i.qty, 0),
      paidAt: paid ? at : '', completedAt: input.status === 'completed' ? at : ''
    });
    if (order.type === 'pickup') order.pickup = Object.assign({ name: '', code: String(Math.floor(1000 + Math.random() * 9000)) }, order.pickup);
    if (order.type === 'store') order.logs = [{ at, operator: 'admin', action: '到店收银', detail: order.payMethod + ' ' + money(order.total) + '，已扣减库存' }];
    else order.logs = [{ at, operator: 'admin', action: '后台录入订单', detail: '起始状态：' + STATUS[order.status] + (paid ? '，' + order.payMethod + ' ' + money(order.total) + (order.deliveryFee ? '（含快递费 ' + money(order.deliveryFee) + '）' : '') : '') + '，已扣减库存' }];
    if (order.logistics) order.logs.push({ at, operator: 'admin', action: '订单发货', detail: order.logistics.company + ' ' + order.logistics.no });
    try { localStorage.setItem(CREATED_KEY, JSON.stringify([order].concat(readCreated()))); } catch (e) {}
    return order;
  }
  function get(no) {
    return list().find((order) => order.no === no) || null;
  }
  // 合并修改并追加一条操作记录
  function update(no, changes, log) {
    const order = get(no);
    if (!order) return null;
    const patches = readPatches();
    const patch = Object.assign({}, patches[no] || {}, changes);
    if (log) patch.logs = (order.logs || []).concat([Object.assign({ at: now() }, log)]);
    patches[no] = patch;
    writePatches(patches);
    return get(no);
  }
  function reset() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(CREATED_KEY); } catch (e) {}
  }
  function format(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function now() { return format(new Date()); }
  function clock() { const t = now(); return t > DEMO_NOW ? t : DEMO_NOW; }
  // 付款后的状态：外卖配送中，自提待自提，快递待发货，到店直接已完成
  function paidStatus(type) {
    return type === 'takeaway' ? 'delivering' : type === 'pickup' ? 'ready' : type === 'store' ? 'completed' : 'paid';
  }
  // 页签匹配：已取消页签包含已退款
  function inTab(order, tab) {
    if (!tab || tab === 'all') return true;
    return order.status === tab;
  }
  // 退款：累计已退、还能退；登记退款后，未完成的订单全额退完自动变「已取消」，已完成的订单保持已完成
  function refunded(order) { return (order.refunds || []).reduce((sum, r) => sum + Number(r.amount), 0); }
  function refundable(order) { return Math.max(0, Math.round((order.total - refunded(order)) * 100) / 100); }
  function refundLabel(order) { const t = refunded(order); return !t ? '' : (t >= order.total ? '全额退款 ' : '部分退款 ') + money(t); }
  // record.items 为 [{ name, qty }]：退款商品和退款件数
  function addRefund(no, record) {
    const order = get(no);
    if (!order) return null;
    const rec = Object.assign({ no: newNo('TK', now(), allRefunds().map((r) => r.no)), at: now(), operator: 'admin' }, record);
    const refunds = (order.refunds || []).concat([rec]);
    const full = refunds.reduce((sum, r) => sum + Number(r.amount), 0) >= order.total;
    let next = update(no, { refunds }, { operator: rec.operator, action: '登记退款', detail: refundItemsText(rec) + '，退款 ' + money(rec.amount) + '，原因：' + rec.reason });
    if (full && !['completed', 'canceled'].includes(order.status)) next = update(no, { status: 'canceled', canceledAt: rec.at, cancelReason: '已全额退款', statusBeforeRefund: order.status }, { operator: '系统', action: '订单取消', detail: '已全额退款，订单由' + STATUS[order.status] + '变为已取消' });
    return next;
  }
  // 删除退款记录（登记错了时用）；因全额退款自动取消的订单，删除后不再全额就恢复到取消前的状态
  function deleteRefund(no, refundNo) {
    const order = get(no);
    if (!order) return null;
    const rec = order.refunds.find((r) => r.no === refundNo);
    if (!rec) return order;
    const refunds = order.refunds.filter((r) => r.no !== refundNo);
    let next = update(no, { refunds }, { operator: 'admin', action: '删除退款记录', detail: rec.no + '，' + refundItemsText(rec) + '，' + money(rec.amount) });
    const stillFull = refunds.reduce((sum, r) => sum + Number(r.amount), 0) >= order.total;
    if (order.cancelReason === '已全额退款' && order.statusBeforeRefund && !stillFull) next = update(no, { status: order.statusBeforeRefund, canceledAt: '', cancelReason: '', statusBeforeRefund: '' }, { operator: '系统', action: '订单恢复', detail: '订单由已取消恢复为' + STATUS[order.statusBeforeRefund] });
    return next;
  }
  // 所有退款记录（售后订单列表用），最新在前
  function allRefunds() {
    return list().flatMap((order) => (order.refunds || []).map((r) => Object.assign({ order }, r))).sort((a, b) => (a.at < b.at ? 1 : -1));
  }
  function money(n) {
    const v = Number(n || 0);
    return '¥' + (v % 1 ? v.toFixed(2) : String(v));
  }
  // 某个商品累计退了几件；退款商品文字如「口味王槟榔 · 分享装 ×2」
  function refundedQty(order, name) { return (order.refunds || []).reduce((sum, r) => sum + r.items.filter((i) => i.name === name).reduce((s, i) => s + Number(i.qty), 0), 0); }
  function refundItemsText(r) { return r.items.map((i) => i.name + ' ×' + i.qty).join('、'); }
  function count(order) {
    return order.items.reduce((sum, i) => sum + Number(i.qty), 0);
  }

  window.XWOrders = { STORE, TYPES, STATUS, TABS, TONE, REFUND_REASONS, refunded, refundable, refundLabel, addRefund, deleteRefund, refundedQty, refundItemsText, allRefunds, list, get, update, create, reset, now, clock, paidStatus, inTab, money, count };
})();
