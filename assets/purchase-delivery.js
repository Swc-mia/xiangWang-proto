(() => {
  const tabs=[...document.querySelectorAll('[data-delivery]')],button=document.getElementById('purchaseAddressButton'),copy=document.getElementById('purchaseLocationText'),hint=document.getElementById('purchaseDeliveryHint');
  let sheet;
  function currentAddress(){const list=DomesticAddress.read(),id=localStorage.getItem('ai-lab-selected-address');return list.find(item=>String(item.id)===id)||list.find(item=>item.isDefault)||list[0]||null}
  function sync(){
    const address=currentAddress(),config=Delivery.read(),choice=Delivery.selected(),km=Delivery.distance(address);
    if(choice==='takeaway'&&Delivery.mode(address)==='express'){
      Delivery.select('express');showMessage('收货地址超出3km外卖范围，已切换快递');
    }
    const method=Delivery.selected(),pickup=method==='pickup';
    tabs.forEach(tab=>{const active=tab.dataset.delivery===method;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1});
    button.disabled=pickup;document.getElementById('purchaseLocationArrow').hidden=pickup;
    copy.textContent=pickup?config.storeName+' · '+config.storeAddress:address?address.region+' '+address.detail:'请选择收货地址';
    const issue=Delivery.issue(address,method);
    hint.textContent=issue||(pickup?'到店自取，不受距离限制':method==='takeaway'?'距门店'+km.toFixed(2)+'km · 外卖配送范围3km':(km!==null&&km>3?'距门店'+km.toFixed(2)+'km，超出外卖范围 · ':'')+Delivery.summary(config));
    hint.classList.toggle('warning',!!issue||(!pickup&&km!==null&&km>3));
  }
  tabs.forEach(tab=>tab.onclick=()=>{Delivery.select(tab.dataset.delivery);sync()});
  document.querySelector('.delivery-tabs').onkeydown=event=>{
    const index=tabs.indexOf(document.activeElement);if(index<0)return;
    const next=event.key==='ArrowRight'?(index+1)%tabs.length:event.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:null;
    if(next!==null){event.preventDefault();tabs[next].focus();tabs[next].click()}
  };
  function edit(id){localStorage.setItem('ai-lab-address-return','purchase');if(id)localStorage.setItem('ai-lab-edit-address',id);else localStorage.removeItem('ai-lab-edit-address');location.href='address-form.html'}
  function close(){sheet.hidden=true;button.focus({preventScroll:true})}
  button.onclick=()=>{
    if(!sheet){
      sheet=document.createElement('div');sheet.className='purchase-address-mask';sheet.hidden=true;
      sheet.innerHTML='<section class="purchase-address-dialog" role="dialog" aria-modal="true" aria-labelledby="purchaseAddressTitle"><header><strong id="purchaseAddressTitle">选择收货地址</strong><button type="button" aria-label="关闭地址选择">×</button></header><div id="purchaseAddressList"></div><a href="address-form.html" class="purchase-add-address">新增收货地址</a></section>';
      document.body.append(sheet);sheet.querySelector('header button').onclick=close;sheet.onclick=event=>{if(event.target===sheet)close()};
      sheet.onkeydown=event=>{if(event.key==='Escape')close();if(event.key==='Tab'){const nodes=[...sheet.querySelectorAll('button,a')],first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}};
      sheet.querySelector('.purchase-add-address').onclick=event=>{event.preventDefault();edit()};
    }
    const list=sheet.querySelector('#purchaseAddressList'),addresses=DomesticAddress.read();list.replaceChildren();
    addresses.forEach(address=>{
      const row=document.createElement('article');row.className='purchase-address-item';
      const choose=document.createElement('button');choose.type='button';choose.textContent=address.name+'　'+address.phone;
      const detail=document.createElement('small');detail.textContent=address.region+' '+address.detail;choose.append(detail);
      choose.onclick=()=>{localStorage.setItem('ai-lab-selected-address',address.id);close();sync()};
      const link=document.createElement('a');link.href='address-form.html';link.textContent=Delivery.hasLocation(address.location)?'编辑地址':'完善地址定位';link.onclick=event=>{event.preventDefault();edit(address.id)};
      row.append(choose,link);list.append(row);
    });
    if(!addresses.length){const empty=document.createElement('p');empty.textContent='暂无收货地址，请先新增地址并定位';list.append(empty)}
    sheet.hidden=false;sheet.querySelector('header button').focus();
  };
  window.addEventListener('pageshow',sync);window.addEventListener('focus',sync);
  window.addEventListener('storage',event=>{if(['xiangwang-delivery-mode','xiangwang-delivery-config','ai-lab-addresses','ai-lab-selected-address'].includes(event.key))sync()});
  sync();
})();
