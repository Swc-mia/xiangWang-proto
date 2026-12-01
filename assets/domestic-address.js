(() => {
  const provinces=['北京市','天津市','河北省','山西省','内蒙古自治区','辽宁省','吉林省','黑龙江省','上海市','江苏省','浙江省','安徽省','福建省','江西省','山东省','河南省','湖北省','湖南省','广东省','广西壮族自治区','海南省','重庆市','四川省','贵州省','云南省','西藏自治区','陕西省','甘肃省','青海省','宁夏回族自治区','新疆维吾尔自治区'];
  // 地址选择器沿用原型示例地区；正式接入时替换为完整省市区数据。
  const regions=[{name:'湖南省',cities:[{name:'长沙市',districts:['芙蓉区','天心区','岳麓区','开福区','雨花区','望城区']},{name:'湘潭市',districts:['雨湖区','岳塘区']},{name:'岳阳市',districts:['岳阳楼区','云溪区','君山区']}]},{name:'上海市',cities:[{name:'上海市',districts:['徐汇区','黄浦区','静安区','浦东新区']}]},{name:'北京市',cities:[{name:'北京市',districts:['朝阳区','东城区','西城区','海淀区']}]},{name:'广东省',cities:[{name:'深圳市',districts:['南山区','福田区','罗湖区','宝安区']},{name:'广州市',districts:['天河区','越秀区','海珠区','白云区']}]},{name:'浙江省',cities:[{name:'杭州市',districts:['西湖区','上城区','拱墅区','滨江区']},{name:'宁波市',districts:['海曙区','鄞州区','江北区','北仑区']}]}];
  const isDomestic=address=>address&&(!address.country||['中国大陆','中国','CN'].includes(address.country))&&provinces.some(province=>String(address.region||'').includes(province));
  // 示例地址：都带微信选点的经纬度；前两个在门店外卖配送区域内，后两个超出
  const DEFAULTS=[
    {id:'a1',name:'林晓',phone:'13800132068',region:'湖南省长沙市芙蓉区',detail:'五一大道 66 号',location:{lat:28.2058,lng:113.0106},isDefault:true},
    {id:'a2',name:'林晓',phone:'13800132068',region:'湖南省长沙市天心区',detail:'黄兴南路 99 号 6 楼',location:{lat:28.1878,lng:113.0136}},
    {id:'a3',name:'林晓',phone:'13800132068',region:'湖南省长沙市岳麓区',detail:'梅溪湖国际广场 2 栋 1806',location:{lat:28.2078,lng:112.8906}},
    {id:'a4',name:'林晓（公司）',phone:'13800132068',region:'广东省深圳市南山区',detail:'科苑路 15 号 A 座',location:{lat:22.5431,lng:113.9425}}
  ];
  const hasLocation=a=>!!a&&a.location&&Number.isFinite(a.location.lat)&&Number.isFinite(a.location.lng);
  // 地址都由微信选点新增，必带经纬度；旧原型存下的无经纬度地址直接丢弃，全部丢弃时回到示例地址
  function read(fallback=DEFAULTS){let saved;try{saved=JSON.parse(localStorage.getItem('ai-lab-addresses')||'null')}catch(_){}if(!Array.isArray(saved))return structuredClone(fallback).filter(isDomestic);const list=saved.filter(a=>isDomestic(a)&&hasLocation(a));return saved.length&&!list.length?structuredClone(DEFAULTS):list}
  function save(list){let previous=[];try{const value=JSON.parse(localStorage.getItem('ai-lab-addresses')||'[]');if(Array.isArray(value))previous=value}catch(_){}localStorage.setItem('ai-lab-addresses',JSON.stringify([...previous.filter(item=>!isDomestic(item)),...list.filter(isDomestic)]))}
  window.DomesticAddress={provinces,regions,isDomestic,read,save,DEFAULTS};
})();
