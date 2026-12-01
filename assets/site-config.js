(() => {
  const key='xiangwang-site-config';
  const defaults={serviceHours:'每天 09:00–22:00',announcement:'新品与店铺活动将通过本公告发布，敬请关注湘旺槟榔最新动态。',banners:[],storyCover:'../../assets/brand/brand-wide.svg',aboutImage:'../../assets/brand/about-long.svg',contact:{phones:[{label:'客服热线1',number:''},{label:'客服热线2',number:''}],qrs:[{label:'微信客服1',image:'../../assets/wechat-service-qr.png'},{label:'微信客服2',image:'../../assets/wechat-service-qr.png'}]},
    // 后台语音提醒：各类提醒开关、未处理重复提醒间隔（分钟）、播报音量（0–100）、营业时间外不播报
    // 推荐商品：商品 id 按展示顺序排列（小程序首页、购物车「推荐商品」），最多 10 个
    recommend:['xw-classic','xw-select','xw-sharing','xw-gouqi-classic'],
    reminders:{newOrder:true,takeawayTimeout:true,pickupTimeout:true,expressTimeout:true,lowStock:true,repeatMinutes:5,volume:80,quietOutsideHours:true}};
  const imageSource=value=>typeof value==='string'&&(/^(?:\.\.\/\.\.\/assets\/|data:image\/(?:png|jpeg|webp);base64,)/.test(value));
  function read(){
    let value;try{value=JSON.parse(localStorage.getItem(key)||'null')}catch(_){}
    if(!value||typeof value!=='object')return structuredClone(defaults);
    const contact=value.contact||{};
    let phones=Array.isArray(contact.phones)?contact.phones.filter(item=>item&&typeof item==='object').slice(0,2):[];
    let qrs=Array.isArray(contact.qrs)?contact.qrs.filter(item=>item&&imageSource(item.image)).slice(0,2):[];
    // 旧版默认示例改为两组展示；已填写的电话、已上传的二维码保持原样。
    if(!phones.length||(contact.mode&&phones.length===1&&!phones[0].number))phones=structuredClone(defaults.contact.phones);
    if(!qrs.length||(contact.mode&&qrs.length===1&&qrs[0].label==='微信客服'&&qrs[0].image==='../../assets/wechat-service-qr.png'))qrs=structuredClone(defaults.contact.qrs);
    // 提醒设置：旧数据没有时用默认值，逐项校验类型
    const r=value.reminders&&typeof value.reminders==='object'?value.reminders:{},d=defaults.reminders,bool=k=>typeof r[k]==='boolean'?r[k]:d[k];
    const reminders={newOrder:bool('newOrder'),takeawayTimeout:bool('takeawayTimeout'),pickupTimeout:bool('pickupTimeout'),expressTimeout:bool('expressTimeout'),lowStock:bool('lowStock'),repeatMinutes:Number.isInteger(r.repeatMinutes)&&r.repeatMinutes>0?r.repeatMinutes:d.repeatMinutes,volume:Number.isInteger(r.volume)&&r.volume>=0&&r.volume<=100?r.volume:d.volume,quietOutsideHours:bool('quietOutsideHours')};
    const recommend=Array.isArray(value.recommend)?[...new Set(value.recommend.filter(id=>typeof id==='string'))].slice(0,10):structuredClone(defaults.recommend);
    return {recommend,serviceHours:typeof value.serviceHours==='string'?value.serviceHours:defaults.serviceHours,announcement:typeof value.announcement==='string'?value.announcement:defaults.announcement,banners:Array.isArray(value.banners)?value.banners.filter(imageSource).slice(0,5):[],storyCover:imageSource(value.storyCover)?value.storyCover:defaults.storyCover,aboutImage:imageSource(value.aboutImage)?value.aboutImage:defaults.aboutImage,contact:{phones,qrs},reminders};
  }
  function save(value){localStorage.setItem(key,JSON.stringify(value))}
  const validPhone=value=>/^(?:1[3-9]\d{9}|0\d{2,3}-?\d{7,8}(?:-\d{1,6})?|(?:400|800)-?\d{3}-?\d{4})$/.test(String(value).trim());
  window.SiteConfig={read,save,defaults,validPhone,imageSource};
})();
