/* 店员配送：列表页、详情页共用的小工具（等待时长、超时、地址拆分、导航、拨号） */
(function () {
  const O = window.XWOrders;
  const ms = (t) => new Date(t.replace(' ', 'T')).getTime();
  // 原型按演示时间算示例订单（O.clock，2026-11-30 15:40 之后用电脑时间），后台录入的订单按电脑当前时间；正式环境用服务器时间
  const nowOf = (o) => (o.source === 'admin' ? Date.now() : new Date(O.clock().replace(' ', 'T') + ':00').getTime());
  // 超时时长取配送配置：外卖付款后 N 分钟未送达
  const limit = () => (window.Delivery ? Delivery.read().timeouts.takeaway : 60) * 6e4;
  const waited = (o) => Math.max(0, nowOf(o) - ms(o.paidAt));
  const overtime = (o) => waited(o) > limit();
  // 时长文字：不到 1 小时写「N 分钟」，否则「H 小时 M 分」
  function duration(v) {
    const m = Math.max(1, Math.round(v / 6e4));
    return m < 60 ? m + ' 分钟' : Math.floor(m / 60) + ' 小时' + (m % 60 ? ' ' + (m % 60) + ' 分' : '');
  }
  // 地址拆成「省市区」和「街道门牌」：送货时最需要看的是后半段，放大显示
  function splitAddress(address) {
    const a = String(address || '').trim(), m = a.match(/^(.*?(?:区|县|旗))\s*(.+)$/);
    if (!m) return { region: '', detail: a };
    return { region: m[1].replace(/^.*?省/, ''), detail: m[2] };
  }
  // 导航：小程序调用 wx.openLocation（收货地址经纬度、地址文字），打开微信内置地图选择高德 / 腾讯 / 百度导航；原型以提示代替
  function navigate(o, toast) { toast('打开地图导航：' + ((o && o.receiver && o.receiver.address) || '未填地址')); }
  // 拨号：wx.makePhoneCall 直接拨打收货人手机号
  function call(phone, toast) { toast(phone ? '拨打 ' + phone : '这个订单没有收货人手机号'); }
  window.StaffDelivery = { waited, overtime, limit, duration, splitAddress, navigate, call };
})();
