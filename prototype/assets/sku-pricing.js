(() => {
  const key='xiangwang-sku-pricing',cartStorage='xiangwang-cart-items';
  const catalog=[
    {id:'xw-hecheng-classic',code:'SP202608210018',name:'和成天下槟榔 · 经典装',category:'hecheng',price:30,image:'areca-hecheng.svg',priceTiers:[{minQty:3,price:27},{minQty:5,price:25}]},
    {id:'xw-hecheng-sharing',code:'SP202608170014',name:'和成天下槟榔 · 分享装',category:'hecheng',price:50,image:'areca-hecheng.svg'},
    {id:'xw-gouqi-classic',code:'SP202608190026',name:'枸杞槟榔 · 经典装',category:'gouqi',price:20,image:'areca-gouqi.svg',stock:8},
    {id:'xw-gouqi-sharing',code:'SP202608150008',name:'枸杞槟榔 · 分享装',category:'gouqi',price:30,image:'areca-gouqi.svg'},
    {id:'xw-kouweiwang-classic',code:'SP202608200031',name:'口味王槟榔 · 经典装',category:'kouweiwang',price:20,image:'areca-kouweiwang.svg'},
    {id:'xw-kouweiwang-sharing',code:'SP202608180019',name:'口味王槟榔 · 分享装',category:'kouweiwang',price:30,image:'areca-kouweiwang.svg'},
    {id:'xw-classic',code:'SP202608160011',name:'湘旺槟榔 · 经典款',category:'xiangwang',price:10,image:'areca-classic.svg',priceTiers:[{minQty:3,price:8}]},
    {id:'xw-select',code:'SPXW000002',name:'湘旺槟榔 · 精选款',category:'xiangwang',price:20,image:'areca-select.svg',stock:2},
    {id:'xw-sharing',code:'SPXW000003',name:'湘旺槟榔 · 分享装',category:'xiangwang',price:30,image:'areca-sharing.svg'},
    {id:'xw-gift',code:'SPXW000004',name:'湘旺槟榔 · 礼盒装',category:'xiangwang',price:50,image:'areca-gift.svg'}
  ];
  function store(){try{const value=JSON.parse(localStorage.getItem(key)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch(_){return {}}}
  function cents(value){const n=Number(value);if(value==null||String(value).trim()===''||!Number.isFinite(n)||n<0||Math.abs(n*100-Math.round(n*100))>0.000001)throw new Error('价格需为不小于0、最多两位小数的数字');return Math.round(n*100)}
  function tiers(rows){const seen=new Set();return (rows||[]).map(row=>{const minQty=Number(row.minQty);if(!Number.isSafeInteger(minQty)||minQty<2)throw new Error('起购数量需为不小于2的整数');if(seen.has(minQty))throw new Error('起购数量不能重复');seen.add(minQty);return {minQty,price:cents(row.price)/100}}).sort((a,b)=>a.minQty-b.minQty)}
  function codeFor(item){return item.productCode||catalog.find(p=>p.id===(item.productId||item.id))?.code||item.productId||item.id}
  function productByCode(code){return catalog.find(p=>p.code===code)}
  function productById(id){const base=catalog.find(p=>p.id===id)||catalog[0],saved=store()[base.code];return {...base,...(saved?{name:saved.name,category:saved.category}:{}),productCode:base.code}}
  function skus(item){const saved=store()[codeFor(item)];if(saved)return saved.skus.map(sku=>({...sku,limit:saved.limit||99}));return [{code:item.skuCode||'DEFAULT',spec:Array.isArray(item.spec)?item.spec.join(' / '):item.spec||'标准装',basePrice:Number(item.basePrice??item.price??0),priceTiers:item.priceTiers?.length?item.priceTiers:catalog.find(p=>p.id===(item.productId||item.id))?.priceTiers||[],stock:Number(item.stock??99),limit:Number(item.limit??99),enabled:true}]}
  function resolve(item){const list=skus(item);if(item.skuCode)return list.find(s=>s.code===item.skuCode)||(item.skuCode==='DEFAULT'?list.find(s=>s.enabled&&s.stock>0)||list[0]:null)||{...item,code:item.skuCode,basePrice:Number(item.basePrice??item.price??0),priceTiers:item.priceTiers||[],enabled:false,stock:0,limit:99};return list.find(s=>s.enabled&&s.stock>0)||list[0]}
  function identity(item){const sku=resolve(item);return 'sku:'+encodeURIComponent(codeFor(item))+'/'+encodeURIComponent(sku.code)}
  function quote(item,quantity){const qty=Number(quantity);if(!Number.isSafeInteger(qty)||qty<1)throw new Error('购买数量需为正整数');const sku=resolve(item),baseCents=cents(sku.basePrice),rules=tiers(sku.priceTiers);let unitCents=baseCents,minQty=1;for(const rule of rules)if(qty>=rule.minQty){unitCents=cents(rule.price);minQty=rule.minQty}const totalCents=unitCents*qty;if(!Number.isSafeInteger(totalCents))throw new Error('金额超出可用范围');return {unitPrice:unitCents/100,basePrice:baseCents/100,total:totalCents/100,totalCents,minQty,priceTiers:rules,available:sku.enabled!==false&&sku.stock>0,stock:sku.stock,limit:sku.limit||99}}
  function priced(item,qty=item.qty||1){const sku=resolve(item),q=quote(item,qty);return {...item,productId:item.productId||item.id,productCode:codeFor(item),skuCode:sku.code||item.skuCode,skuKey:identity(item),spec:item.skuCode?item.spec||sku.spec:sku.spec,qty,basePrice:q.basePrice,price:q.unitPrice,priceTiers:q.priceTiers,matchedMinQty:q.minQty,subtotal:q.total,stock:q.stock,limit:q.limit,availability:q.available?(item.availability==='sold'||item.availability==='off'?item.availability:'normal'):'off'}}
  function priceCart(items){const grouped=new Map();items.forEach(item=>{const id=identity(item),prior=grouped.get(id);grouped.set(id,prior?{...prior,qty:Number(prior.qty)+Number(item.qty)}:{...item})});return [...grouped.values()].map(item=>priced(item,Number(item.qty)))}
  function readCart(){let list;try{const raw=localStorage.getItem(cartStorage);list=JSON.parse(raw||'[]');if(raw===null){const legacy=JSON.parse(localStorage.getItem('xiangwang-miniapp-cart-m1')||'null');if(legacy)list=[legacy]}}catch(_){list=[]}return priceCart((Array.isArray(list)?list:[]).filter(item=>item&&typeof item.id==='string'&&Number.isSafeInteger(item.qty)&&item.qty>0))}
  function writeCart(items){const next=priceCart(items);localStorage.setItem(cartStorage,JSON.stringify(next));return next}
  function addCart(item){const next=priceCart([...readCart(),priced(item)]);const changed=next.find(p=>p.skuKey===identity(item));if(changed.availability==='off'||changed.availability==='sold')throw new Error('该规格暂不可购买');if(changed.qty>Math.min(changed.limit,changed.stock))throw new Error('数量超出库存或限购限制');return writeCart(next)}
  function saveProduct(config){if(!config.code||!Array.isArray(config.skus)||!config.skus.length)throw new Error('请先配置商品与SKU');const codes=new Set();config.skus=config.skus.map(sku=>{if(!sku.code||codes.has(sku.code))throw new Error('SKU编号不能重复');codes.add(sku.code);if(!Number.isInteger(sku.stock)||sku.stock<0)throw new Error('库存需为非负整数');return {...sku,basePrice:cents(sku.basePrice)/100,priceTiers:tiers(sku.priceTiers)}});const saved=store();saved[config.code]=config;localStorage.setItem(key,JSON.stringify(saved))}
  // 凑单提示：当前数量下，再买几包能降到下一档更低单价；没有更低档时返回 null
  function nextTier(item,quantity){const q=quote(item,quantity),current=cents(q.unitPrice),rule=q.priceTiers.find(t=>t.minQty>Number(quantity)&&cents(t.price)<current);return rule?{more:rule.minQty-Number(quantity),minQty:rule.minQty,price:rule.price,text:'再买 '+(rule.minQty-Number(quantity))+' 包，单价降到 '+money(rule.price)}:null}
  function total(items){return priceCart(items).reduce((sum,item)=>sum+cents(item.price)*item.qty,0)/100}
  const money=value=>'¥'+(Math.round(Number(value)*100)/100).toFixed(2);
  function stockBadge(item){const q=quote(item,1);if(!q.available)return '<span class="xw-soldout"><span>已售罄</span></span>';if(q.stock<=3)return '<span class="xw-stock xw-stock--urgent">仅剩<b>'+q.stock+'</b>包</span>';if(q.stock<=10)return '<span class="xw-stock">剩<b>'+q.stock+'</b>包</span>';return ''}
  window.SkuPricing={stockBadge,catalog,store,codeFor,productByCode,productById,skus,resolve,identity,quote,priced,priceCart,readCart,writeCart,addCart,saveProduct,tiers,cents,total,money,nextTier};
})();
