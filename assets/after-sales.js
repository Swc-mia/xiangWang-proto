(function(){
  const key='xw-admin-after-sales-v1';
  // 示例：一条处理中、一条已完成；小程序一期不开放售后，均由后台手动登记
  const seed=[
    {no:'AS202611300001',orderNo:'202611290015',orderType:'takeaway',orderStatus:'completed',productName:'和成天下槟榔 · 经典装',spec:'30g / 单包',type:'补发',feedback:'顾客反馈少送了 1 包',status:'售后中',requestedAt:'2026-11-30 10:20',handledAt:'',amount:'',reason:''},
    {no:'AS202611270001',orderNo:'202611260012',orderType:'pickup',orderStatus:'completed',productName:'湘旺槟榔 · 礼盒装',spec:'礼盒装',type:'仅退款',feedback:'礼盒外包装压坏',status:'已售后',requestedAt:'2026-11-27 09:40',handledAt:'2026-11-27 11:05',amount:20,reason:'与顾客协商，部分退款 20 元',operator:'王店长'}
  ];
  let memory=null;
  function read(){
    if(memory)return memory;
    try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))return memory=saved}catch(error){}
    return memory=seed.map(item=>({...item}));
  }
  function write(records){
    memory=records;
    try{localStorage.setItem(key,JSON.stringify(records))}catch(error){}
    window.dispatchEvent(new CustomEvent('after-sales:change'));
  }
  function latest(orderNo,productName){return read().find(item=>item.orderNo===orderNo&&item.productName===productName)}
  function active(orderNo,productName){const record=latest(orderNo,productName);return record?.status==='售后中'?record:null}
  function orderStatus(orderNo){const records=read().filter(item=>item.orderNo===orderNo);return records.some(item=>item.status==='售后中')?'售后中':records.some(item=>item.status==='已售后')?'已售后':'无售后'}
  function create(orderNo,product,orderType,orderStatus){
    const existing=active(orderNo,product.name);
    if(existing)return {record:existing,created:false};
    const records=read(),sequence=String(Math.max(0,...records.map(item=>Number(String(item.no).slice(-4))||0))+1).padStart(4,'0');
    const record={no:`AS20260904${sequence}`,orderNo,orderType,orderStatus,productName:product.name,spec:product.spec||product.template||'—',status:'售后中',requestedAt:'2026-09-04 16:00',handledAt:'',amount:'',reason:''};
    write([record,...records]);
    return {record,created:true};
  }
  function update(no,changes){const records=read().map(item=>item.no===no?{...item,...changes}:item);write(records);return records.find(item=>item.no===no)}
  window.AfterSalesStore={list:()=>read().map(item=>({...item})),latest,active,orderStatus,create,update};
})();
