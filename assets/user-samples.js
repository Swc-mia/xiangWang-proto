/* 湘旺槟榔用户示例数据：后台「用户列表 / 用户详情」共用。
   用户在小程序微信登录注册，资料只有头像、昵称、手机号（微信授权绑定）；订单数和消费金额从订单示例数据实时计算。
   账号状态：正常、已封禁（后台开关封禁/解封）、注销冷静期（用户申请注销后 7 天内）、已注销（资料已清除）。 */
(function () {
  const KEY = 'xw-user-status-v1';
  const STATUS = { normal: '正常', banned: '已封禁', cooling: '注销冷静期', canceled: '已注销' };
  const USERS = [
    { id: 'U1000754', name: '南风知意', phone: '18673915312', status: 'normal', registeredAt: '2026-08-12 14:18', lastLoginAt: '2026-11-30 15:20',
      addresses: [{ name: '周南', phone: '18673915312', address: '湖南省长沙市芙蓉区解放西路 168 号 2 栋 1202 室', isDefault: true }] },
    { id: 'U1000421', name: '栗子同学', phone: '17712849086', status: 'normal', registeredAt: '2026-09-03 10:26', lastLoginAt: '2026-11-30 14:22',
      addresses: [{ name: '陈栗', phone: '17712849086', address: '湖南省长沙市天心区黄兴南路 99 号 6 楼', isDefault: true }, { name: '陈栗', phone: '17712849086', address: '江苏省南京市鼓楼区中山北路 105 号 2 单元 901 室' }] },
    { id: 'U1000186', name: '圆点计划', phone: '15867243021', status: 'normal', registeredAt: '2026-09-21 19:40', lastLoginAt: '2026-11-30 15:31',
      addresses: [{ name: '林圆', phone: '15867243021', address: '广东省深圳市南山区科苑路 15 号 A 座 1806 室', isDefault: true }] },
    { id: 'U1000902', name: '阿槟', phone: '13955127716', status: 'banned', registeredAt: '2026-10-08 08:52', lastLoginAt: '2026-11-18 21:06', addresses: [] },
    { id: 'U1000633', name: '湘味小王', phone: '13588342208', status: 'cooling', registeredAt: '2026-07-15 16:30', lastLoginAt: '2026-11-25 09:12', cancelAppliedAt: '2026-11-25 09:15', cancelAt: '2026-12-02 09:15', addresses: [] },
    { id: 'U1000518', name: '已注销用户', phone: '', status: 'canceled', registeredAt: '2026-06-02 11:08', lastLoginAt: '2026-10-20 18:44', canceledAt: '2026-10-27 18:50', addresses: [] },
    { id: 'U1000988', name: '微信用户', phone: '', status: 'normal', registeredAt: '2026-11-29 22:10', lastLoginAt: '2026-11-29 22:10', addresses: [] }
  ];

  function readStatus() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  // 后台只能在「正常 / 已封禁」之间切换；注销冷静期、已注销由用户在小程序操作
  function setBanned(id, banned) {
    const map = readStatus();
    map[id] = banned ? 'banned' : 'normal';
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {}
  }
  // 订单统计：订单数、消费金额（已付款订单实付 - 已退款）、退款金额、最近下单时间
  function stats(id) {
    const orders = window.XWOrders ? XWOrders.list().filter((o) => o.user.id === id) : [];
    const paid = orders.filter((o) => o.paidAt);
    const refunded = paid.reduce((sum, o) => sum + XWOrders.refunded(o), 0);
    const spent = paid.reduce((sum, o) => sum + o.total, 0) - refunded;
    const lastOrderAt = orders.map((o) => o.createdAt).sort().pop() || '';
    return { orders, count: orders.length, spent, refunded, lastOrderAt };
  }
  function list() {
    const map = readStatus();
    return USERS.map((u) => Object.assign(structuredClone(u), ['normal', 'banned'].includes(u.status) && map[u.id] ? { status: map[u.id] } : {}));
  }
  function get(id) { return list().find((u) => u.id === id) || null; }

  window.XWUsers = { STATUS, list, get, stats, setBanned };
})();
