(() => {
  const mode=document.body.dataset.phoneMode;
  const phone=document.getElementById('credentialInput'),code=document.getElementById('codeInput'),send=document.getElementById('sendCode'),submit=document.getElementById('verifySubmit'),error=document.getElementById('verifyError');
  let sentAt=0,timer;
  const account=XWAccount;
  const current=account.maskPhone(account.profile().phone);
  document.getElementById('methodTip').textContent=mode==='bind'?'请输入新的手机号并完成验证。':mode==='cancel'?'为确认本人操作，请验证手机号 '+current:'请先验证当前手机号 '+current;
  function sync(){code.value=code.value.replace(/\D/g,'').slice(0,6);submit.disabled=code.value.length!==6||(mode==='bind'&&!/^1[3-9]\d{9}$/.test(phone.value));error.textContent=''}
  function reset(){sentAt=0;clearInterval(timer);send.disabled=false;send.textContent='获取验证码';code.value='';sync()}
  phone?.addEventListener('input',()=>{phone.value=phone.value.replace(/\D/g,'').slice(0,11);reset()});code.addEventListener('input',sync);
  send.onclick=()=>{if(mode==='bind'&&!/^1[3-9]\d{9}$/.test(phone.value)){error.textContent='请输入有效的11位手机号';return}sentAt=Date.now();let seconds=60;send.disabled=true;send.textContent='60s 后重发';clearInterval(timer);timer=setInterval(()=>{seconds--;send.textContent=seconds+'s 后重发';if(seconds<=0){clearInterval(timer);send.disabled=false;send.textContent='重新发送'}},1000);account.toast('验证码已发送')};
  submit.onclick=()=>{
    if(!sentAt){error.textContent='请先获取验证码';return}
    if(Date.now()-sentAt>15*60*1000){error.textContent='验证码已过期，请重新获取';return}
    // 原型沿用已有演示验证码，正式验证由服务端完成。
    if(code.value!=='246810'){error.textContent='验证码错误，请重新输入';return}
    try{
      if(mode==='current'){location.href='bind-phone.html';return}
      if(mode==='bind'){if(!/^1[3-9]\d{9}$/.test(phone.value)){error.textContent='请输入有效的11位手机号';return}account.saveProfile({phone:phone.value});account.toast('手机号已更新');setTimeout(()=>location.href='settings.html',400);return}
      localStorage.setItem('xiangwang-cancellation-requested',String(Date.now()));account.setLoggedIn(false);location.href='account-cancellation-cooling.html';
    }catch(_){error.textContent='保存失败，请重试'}
  };
  sync();
})();
