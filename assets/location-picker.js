(() => {
  let overlay,options,point,origin,previousFocus,requestId=0;
  const sampleCenter={lat:28.1958,lng:113.0106};
  const el=id=>overlay.querySelector('#'+id);
  const project=p=>({x:300+(p.lng-origin.lng)*111.195*Math.cos(origin.lat*Math.PI/180)*30,y:115-(p.lat-origin.lat)*111.195*30});
  function draw(){
    const p=point?project(point):null,store=options.kind==='store'?point:Delivery.read().storeLocation,s=Delivery.hasLocation(store)?project(store):null;
    el('locPin').setAttribute('visibility',p?'visible':'hidden');
    if(p)el('locPin').setAttribute('transform','translate('+p.x+' '+p.y+')');
    el('locRange').setAttribute('visibility',s?'visible':'hidden');
    if(s){el('locRange').setAttribute('cx',s.x);el('locRange').setAttribute('cy',s.y)}
    el('locCoordinates').textContent=point?'已选坐标：'+point.lat.toFixed(6)+'，'+point.lng.toFixed(6):'尚未选择位置';
    el('locLat').value=point?point.lat.toFixed(6):'';el('locLng').value=point?point.lng.toFixed(6):'';
  }
  function setPoint(value,label){point={lat:value.lat,lng:value.lng};el('locStatus').textContent=label||'已选择地图位置，请核对地址后确认';el('locStatus').classList.remove('loc-error');draw()}
  function message(text){el('locStatus').textContent=text;el('locStatus').classList.add('loc-error')}
  function close(){requestId++;overlay.hidden=true;previousFocus?.focus({preventScroll:true})}
  function mount(){
    overlay=document.createElement('div');overlay.className='loc-overlay';overlay.hidden=true;
    overlay.innerHTML=`<section class="loc-dialog" role="dialog" aria-modal="true" aria-labelledby="locTitle"><header class="loc-head"><h2 id="locTitle">地图定位</h2><button class="loc-close" type="button" aria-label="关闭定位">×</button></header><div class="loc-body"><p class="loc-note" id="locAddress"></p><svg id="locMap" class="loc-map" viewBox="0 0 600 230" preserveAspectRatio="none" role="img" aria-label="定位示意地图，可点击选点，也可使用当前位置或输入坐标"><defs><pattern id="locGrid" width="60" height="46" patternUnits="userSpaceOnUse"><rect width="60" height="46" fill="#f1f0e5"/><path d="M0 0H60V46" fill="none" stroke="#FFFFFF" stroke-width="9"/></pattern></defs><rect width="600" height="230" fill="url(#locGrid)"/><path d="M100 0Q190 85 145 150T200 230" stroke="#cce2e4" stroke-width="36" fill="none"/><path d="M0 100H600M340 0V230" stroke="#FFFFFF" stroke-width="17"/><circle id="locRange" cx="300" cy="115" r="90" fill="#D9302A0c" stroke="#D9302A66" stroke-width="1.5" stroke-dasharray="5 4"/><text x="14" y="22" fill="#8A8683" font-size="12">定位示意地图 · 虚线为门店${(window.Delivery?Delivery.read().radius:3)}km外卖范围</text><g id="locPin"><circle r="10" fill="#D9302A" stroke="white" stroke-width="3"/><circle r="3" fill="white"/></g></svg><p class="loc-caption">原型地图用于演示选点；当前位置使用设备定位，正式地图搜索需接入地图服务。</p><div class="loc-tools"><input id="locSearch" type="search" placeholder="筛选示例地点" aria-label="筛选示例地点"><button class="loc-button" id="locCurrent" type="button">使用当前位置</button></div><div class="loc-candidates" id="locCandidates"></div><details><summary>输入经纬度</summary><div class="loc-coordinates"><label>纬度<input id="locLat" type="number" min="-90" max="90" step="any"></label><label>经度<input id="locLng" type="number" min="-180" max="180" step="any"></label></div><button class="loc-button" id="locApply" type="button">应用坐标</button></details><p id="locStatus" class="loc-status" role="status"></p></div><footer class="loc-foot"><span id="locCoordinates"></span><button class="loc-button primary" id="locConfirm" type="button">确认位置</button></footer></section>`;
    document.body.append(overlay);
    overlay.querySelector('.loc-close').onclick=close;
    overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
    overlay.addEventListener('keydown',event=>{
      if(event.key==='Escape'){event.preventDefault();close()}
      if(event.key==='Tab'){const focusable=[...overlay.querySelectorAll('button,input,summary')].filter(n=>n.getClientRects().length&&!n.disabled),first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
    });
    el('locMap').onclick=event=>{const box=el('locMap').getBoundingClientRect(),x=(event.clientX-box.left)/box.width*600,y=(event.clientY-box.top)/box.height*230;setPoint({lat:origin.lat+(115-y)/30/111.195,lng:origin.lng+(x-300)/30/111.195/Math.cos(origin.lat*Math.PI/180)})};
    el('locApply').onclick=()=>{const p={lat:Number(el('locLat').value),lng:Number(el('locLng').value)};if(!el('locLat').value||!el('locLng').value||!Delivery.hasLocation(p))return message('请输入有效的经纬度');origin={...p};setPoint(p)};
    el('locCurrent').onclick=()=>{
      if(!navigator.geolocation)return message('当前环境无法定位，请选择地图位置或输入坐标');
      const id=++requestId;el('locCurrent').disabled=true;el('locStatus').textContent='正在获取当前位置…';
      navigator.geolocation.getCurrentPosition(position=>{if(id!==requestId)return;el('locCurrent').disabled=false;origin={lat:position.coords.latitude,lng:position.coords.longitude};setPoint(origin,'当前位置已定位，请核对门牌地址')},error=>{if(id!==requestId)return;el('locCurrent').disabled=false;message(error.code===1?'未获得定位权限，可在地图选点或输入坐标':'定位失败，请重试或在地图选点')},{enableHighAccuracy:true,timeout:10000,maximumAge:0});
    };
    el('locConfirm').onclick=()=>{if(!Delivery.hasLocation(point))return message('请先选择有效位置');const chosen={...point};const callback=options.onSelect;close();callback(chosen)};
  }
  function open(settings){
    if(!overlay)mount();requestId++;options=settings;previousFocus=document.activeElement;
    point=Delivery.hasLocation(settings.value)?{...settings.value}:null;
    const store=Delivery.read().storeLocation;
    origin=point?{...point}:Delivery.hasLocation(store)?{...store}:{...sampleCenter};
    el('locTitle').textContent=settings.title||'地图定位';el('locAddress').textContent=settings.address||'请核对地图位置与详细地址';el('locStatus').textContent='';el('locSearch').value='';el('locCurrent').disabled=false;
    const center=Delivery.hasLocation(store)?store:sampleCenter;
    // ponytail: 离线示意选点与设备定位共用坐标模型，正式地图/POI接入时替换此视图。
    const candidates=[{name:'门店位置（示例）',point:center},{name:'门店附近（示例）',point:{lat:center.lat+1.2/111.195,lng:center.lng}},{name:'配送范围外（示例）',point:{lat:center.lat+4.2/111.195,lng:center.lng}}];
    function renderCandidates(){const list=el('locCandidates');list.replaceChildren();candidates.filter(item=>item.name.includes(el('locSearch').value.trim())).forEach(item=>{const button=document.createElement('button');button.className='loc-candidate';button.type='button';button.textContent=item.name;button.onclick=()=>{origin={...item.point};setPoint(item.point,item.name+'已选中');list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))};list.append(button)});if(!list.childElementCount){const p=document.createElement('p');p.className='loc-note';p.textContent='没有匹配的示例地点，可使用当前位置或地图选点';list.append(p)}}
    el('locSearch').oninput=renderCandidates;renderCandidates();draw();overlay.hidden=false;el('locSearch').focus();
  }
  window.LocationPicker={open};
})();
