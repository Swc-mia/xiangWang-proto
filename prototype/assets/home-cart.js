// 商品数量、阶梯价和库存检查使用同一份 SKU 配置。
(() => {
  function setup(){
    let saved;try{saved=SkuPricing.readCart()}catch(error){showToast(error.message);return}
    const escape=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function applyItem(item){const id=item.skuKey;PRODUCTS[id]={...item,id,productId:item.productId||item.id,rawName:item.name,rawSpec:item.spec,name:escape(item.name),spec:escape(item.spec),type:'areca'};cart[id]=item.qty;selected.add(id)}
    function restore(){cart={};selected=new Set();saved.forEach(applyItem)}
    const baseArt=art;art=item=>/^areca-(classic|select|sharing|gift|hecheng|gouqi|kouweiwang)\.svg$/.test(item.image||'')?'<img src="../../assets/brand/'+item.image+'" alt="商品图片" style="width:100%;height:100%;object-fit:contain">':baseArt(item);
    const baseRule=cartRule;cartRule=id=>{const item=PRODUCTS[id];if(!item?.skuCode)return baseRule(id);const quote=SkuPricing.quote(item,cart[id]||1);return {stock:item.demoStock??quote.stock,limit:quote.limit}};
    const baseStatus=cartItemStatus;cartItemStatus=id=>{const item=PRODUCTS[id];return item?.availability==='off'?'off':item?.availability==='sold'?'sold':item?.demoStock!=null&&cart[id]>item.demoStock?'over:'+item.demoStock:baseStatus(id)};
    const baseLabel=cartStatusLabel;cartStatusLabel=status=>String(status).startsWith('over:')?'库存仅剩 '+String(status).slice(5)+' 件，请减少数量':baseLabel(status);
    const baseRender=render;
    render=()=>{
      Object.entries(cart).forEach(([id,qty])=>{if(PRODUCTS[id]?.skuCode){const updated=SkuPricing.priced(PRODUCTS[id],qty);PRODUCTS[id]={...PRODUCTS[id],...updated,id}}});
      baseRender();if(mode!=='normal')return;
      const items=Object.entries(cart).filter(([id,qty])=>qty>0&&PRODUCTS[id]?.skuCode).map(([id,qty])=>{const item=PRODUCTS[id];return {...item,id:item.productId,name:item.rawName||item.name,spec:item.rawSpec||item.spec,qty}});
      try{saved=SkuPricing.writeCart(items)}catch(error){showToast(error.message)}
    };
    window.addRecommendedCartItem=item=>{try{saved=SkuPricing.addCart(item);mode='normal';restore();render();showToast('已加入购物车')}catch(error){showToast(error.message);return false}};
    // 查看器演示：商品状态变化只在购物车处理（确认订单只提示一行灰字）；演示态不写入本地购物车
    function demo(list){mode='demo';cart={};selected=new Set();list.forEach(row=>{const item=SkuPricing.priceCart([{...SkuPricing.productById(row.id),qty:row.qty}])[0];if(row.availability)item.availability=row.availability;if(row.stock!=null)item.demoStock=row.stock;applyItem(item);if(row.availability)selected.delete(item.skuKey)});render()}
    restore();render();registerStates({'购物车状态':{
      '当前购物车':()=>{mode='normal';restore();render()},
      '空购物车':()=>demo([]),
      '多件商品':()=>demo([{id:'xw-classic',qty:3},{id:'xw-hecheng-classic',qty:2},{id:'xw-gouqi-sharing',qty:1}]),
      '商品已下架':()=>demo([{id:'xw-classic',qty:2},{id:'xw-gift',qty:1,availability:'off'}]),
      '商品已售罄':()=>demo([{id:'xw-classic',qty:2},{id:'xw-hecheng-classic',qty:1,availability:'sold'}]),
      '库存不足':()=>demo([{id:'xw-classic',qty:2},{id:'xw-kouweiwang-classic',qty:8,stock:5}])
    }});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
