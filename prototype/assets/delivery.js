(() => {
  const key = 'xiangwang-delivery-config';
  // areaMode：外卖范围只按后台在地图上画的区域判断（可多块），按半径已取消，radius 仅为兼容旧数据保留；
  // radius：外卖配送范围（km，直线距离）；amount*/quantity*：快递起送条件（二选一满足即可，可分别开关）。快递一期免运费。
  const defaultAreas = [[{lat:28.2148,lng:112.9862},{lat:28.2186,lng:113.0204},{lat:28.2042,lng:113.0398},{lat:28.1802,lng:113.0352},{lat:28.1716,lng:113.0118},{lat:28.1820,lng:112.9880}]];
  const defaults = {areaMode:'polygon', areas:defaultAreas, radius:3, amountEnabled:true, amount:99, quantityEnabled:true, quantity:5, storeName:'湘旺槟榔门店', storeAddress:'湖南省长沙市芙蓉区五一大道 88 号', storeLocation:{lat:28.1958,lng:113.0106}, enabled:{takeaway:true,pickup:true,express:true}, timeouts:{takeaway:60,pickup:24,express:24}, autoDone:2};
  // autoDone：外卖配送中满 N 小时系统自动确认送达（店员忘点送达时兜底）
  // enabled：三种配送方式各自是否开启（关闭后小程序不显示）；timeouts：超时提醒时长，外卖为付款后多少分钟未送达，自提为多少小时未取货，快递为多少小时未发货
  const labels = {takeaway:'外卖', pickup:'自提', express:'快递'};
  const hasLocation = point => !!point && Number.isFinite(point.lat) && Number.isFinite(point.lng) && Math.abs(point.lat)<=90 && Math.abs(point.lng)<=180;
  const validAreas = list => Array.isArray(list) && list.every(area => Array.isArray(area) && area.length >= 3 && area.every(hasLocation));
  const validRadius = value => Number.isFinite(value) && value > 0 && value <= 50;
  const yuan = cents => '¥' + (cents / 100).toFixed(2);
  function valid(value) {
    return value && typeof value.amountEnabled === 'boolean' && typeof value.quantityEnabled === 'boolean' &&
      Number.isFinite(value.amount) && value.amount > 0 && Number.isSafeInteger(value.quantity) && value.quantity > 0 &&
      typeof value.storeName === 'string' && value.storeName.trim() && typeof value.storeAddress === 'string' && value.storeAddress.trim();
  }
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      // 兼容旧配置：旧版没有 radius，带 fee（快递费已取消）
      if (valid(value)) return {areaMode:'polygon', areas:validAreas(value.areas)&&value.areas.length?value.areas:defaultAreas, radius:validRadius(value.radius)?value.radius:defaults.radius, amountEnabled:value.amountEnabled, amount:value.amount, quantityEnabled:value.quantityEnabled, quantity:value.quantity, storeName:value.storeName, storeAddress:value.storeAddress, storeLocation:hasLocation(value.storeLocation)?value.storeLocation:null, enabled:Object.assign({},defaults.enabled,value.enabled||{}), timeouts:Object.assign({},defaults.timeouts,value.timeouts||{}), autoDone:Number.isInteger(value.autoDone)&&value.autoDone>0?value.autoDone:defaults.autoDone};
    } catch (_) {}
    return structuredClone(defaults);
  }
  function save(value) {
    if (value.areaMode==='polygon') { if (!validAreas(value.areas)||!value.areas.length) throw new Error('请在地图上画出配送区域，每块至少 3 个点'); }
    else if (!validRadius(value.radius)) throw new Error('外卖配送范围需为 0–50 之间的公里数');
    if (!valid(value)) throw new Error('请填写有效的起送条件及门店信息');
    if (!hasLocation(value.storeLocation)) throw new Error('请先定位门店位置');
    if (value.enabled && !Object.values(value.enabled).some(Boolean)) throw new Error('至少开启一种配送方式');
    if (value.timeouts && !Object.values(value.timeouts).every(n=>Number.isInteger(n)&&n>0)) throw new Error('超时时长需为正整数');
    if (value.autoDone!=null && !(Number.isInteger(value.autoDone)&&value.autoDone>0&&value.autoDone<=48)) throw new Error('自动确认送达时长需为 1–48 之间的整数小时');
    localStorage.setItem(key, JSON.stringify(value));
  }
  function distance(address, config=read()) {
    const a=config.storeLocation,b=address?.location;
    if (!hasLocation(a)||!hasLocation(b)) return null;
    const rad=Math.PI/180, dLat=(b.lat-a.lat)*rad, dLng=(b.lng-a.lng)*rad;
    const h=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLng/2)**2;
    return 6371.0088*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
  }
  // 点是否在多边形内（射线法），在服务器本地计算，不调用地图接口
  function inside(point, area) {
    let hit=false;
    for (let i=0,j=area.length-1;i<area.length;j=i++) {
      const a=area[i],b=area[j];
      if ((a.lat>point.lat)!==(b.lat>point.lat) && point.lng<(b.lng-a.lng)*(point.lat-a.lat)/(b.lat-a.lat)+a.lng) hit=!hit;
    }
    return hit;
  }
  // 外卖范围判断：返回不能送的原因，空字符串表示可送；没填地址时不判断
  function takeawayReason(address, config=read()) {
    if (!hasLocation(config.storeLocation)) return '门店尚未定位，请联系门店';
    if (!address) return '';
    if (!hasLocation(address.location)) return '请编辑该地址，重新选择收货地址后使用外卖';
    if (config.areaMode==='polygon') return config.areas.some(area=>inside(address.location,area))?'':'不在门店外卖配送区域内，可选快递或自提';
    const km=distance(address,config);
    return km>config.radius+1e-9?'距门店 '+km.toFixed(2)+'km，超出 '+config.radius+'km 外卖范围，可选快递或自提':'';
  }
  function selected() {
    const value=localStorage.getItem('xiangwang-delivery-mode');
    return labels[value]?value:'takeaway';
  }
  function select(value) {
    if (!labels[value]) throw new Error('请选择有效配送方式');
    localStorage.setItem('xiangwang-delivery-mode',value);
  }
  // 快递起送：goods 为商品金额（元），quantity 为所有商品件数合计；返回是否满足及还差多少
  function expressCheck(goods, quantity, config=read()) {
    const goodsCents=Math.max(0,Math.round(Number(goods||0)*100)), needCents=Math.round(config.amount*100);
    const lackQuantity=config.quantityEnabled?Math.max(0,config.quantity-Number(quantity||0)):null;
    const lackAmount=config.amountEnabled?Math.max(0,needCents-goodsCents)/100:null;
    const ok=(!config.quantityEnabled&&!config.amountEnabled)||lackQuantity===0||lackAmount===0;
    const parts=[], conditions=[];
    if (lackQuantity) parts.push(lackQuantity+' 件');
    if (lackAmount) parts.push(yuan(Math.round(lackAmount*100)));
    if (config.quantityEnabled) conditions.push('满 '+config.quantity+' 件');
    if (config.amountEnabled) conditions.push('满 ¥'+config.amount);
    return {ok, lackQuantity, lackAmount, reason:ok?'':'快递'+conditions.join('或')+'起送，还差 '+parts.join('或')};
  }
  // 各配送方式是否可选及原因；外卖看地址经纬度（新增/编辑地址时由微信选点带出）是否在配送区域内（还没填地址时先不置灰，提交时再提示），快递看起送条件，自提只看门店是否定位
  function options(address, goods, quantity, config=read()) {
    const storeReady=hasLocation(config.storeLocation), km=distance(address,config);
    const takeaway=takeawayReason(address,config);
    const express=expressCheck(goods,quantity,config);
    const list = {
      takeaway:{ok:!takeaway, reason:takeaway, km},
      pickup:{ok:storeReady, reason:storeReady?'':'门店尚未定位，请联系门店'},
      express:{ok:express.ok, reason:express.reason, lackQuantity:express.lackQuantity, lackAmount:express.lackAmount}
    };
    // 后台关闭的配送方式：小程序不显示
    Object.keys(list).forEach(key=>{ if (!config.enabled[key]) list[key]={ok:false, off:true, reason:'门店暂未开通'+labels[key]}; });
    return list;
  }
  // 实际使用的配送方式：用户选的可用就用；快递未满起送也保留用户的选择（提交时提示），其他不可用时按 外卖→快递→自提 顺序找第一个可用的
  function mode(address, goods, quantity, choice=selected()) {
    const list=options(address,goods,quantity);
    if (list[choice].ok||(choice==='express'&&!list.express.off)) return choice;
    return ['takeaway','express','pickup'].find(item=>list[item].ok)||choice;
  }
  // 提交前校验：返回阻止下单的原因，空字符串表示可下单
  function issue(address, goods, quantity, choice=mode(address,goods,quantity)) {
    const list=options(address,goods,quantity);
    if (choice!=='pickup'&&!address) return '请先添加收货地址';
    return list[choice].reason;
  }
  // 运费：三种方式一期都免运费，保留字段供订单记录
  function quote() { return {fee:0, free:true, hint:'快递免运费'}; }
  function expressSummary(config=read()) {
    const conditions=[];
    if (config.quantityEnabled) conditions.push('满 '+config.quantity+' 件');
    if (config.amountEnabled) conditions.push('满 ¥'+config.amount);
    return conditions.length?'快递免运费，商品'+conditions.join('或')+' 可选快递':'快递免运费，不限起送';
  }
  function summary(config=read()) {
    return '外卖：'+(config.areaMode==='polygon'?'门店划定的配送区域内':'门店 '+config.radius+'km 内（含）')+'；'+expressSummary(config)+'；自提不限距离';
  }
  window.Delivery = {read, save, inside, takeawayReason, mode, issue, options, expressCheck, quote, summary, expressSummary, labels, hasLocation, distance, selected, select};
})();
