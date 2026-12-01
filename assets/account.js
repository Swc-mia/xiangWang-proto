(() => {
  const PROFILE='xiangwang-profile', AUTH='xiangwang-auth-state', FAVORITES='xiangwang-favorites';
  const defaults={nickname:'用户2068',phone:'13800132068',avatar:'../../assets/brand/avatar-default.svg'};
  function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch(_){return fallback}}
  function profile(){const stored=read(PROFILE,{});return {...defaults,...(stored&&typeof stored==='object'?stored:{})}}
  function saveProfile(values){localStorage.setItem(PROFILE,JSON.stringify({...profile(),...values}));window.dispatchEvent(new Event('xiangwang:profilechange'))}
  function loggedIn(){return read(AUTH,true)===true}
  function setLoggedIn(value){localStorage.setItem(AUTH,JSON.stringify(value));window.dispatchEvent(new Event('xiangwang:authchange'))}
  function maskPhone(value){return /^1\d{10}$/.test(value)?value.slice(0,3)+'****'+value.slice(-4):'未绑定'}
  function favorites(){const list=read(FAVORITES,[]);return Array.isArray(list)?list.filter(item=>item&&typeof item.id==='string'&&typeof item.name==='string'):[]}
  function saveFavorites(list){localStorage.setItem(FAVORITES,JSON.stringify(list));window.dispatchEvent(new Event('xiangwang:favoriteschange'))}
  function toggleFavorite(item){const list=favorites(),index=list.findIndex(saved=>saved.id===item.id);if(index>=0)list.splice(index,1);else list.push(item);saveFavorites(list);return index<0}
  let toastTimer;
  function toast(text){let node=document.querySelector('.account-toast');if(!node){node=document.createElement('div');node.className='account-toast';node.setAttribute('role','status');document.body.appendChild(node)}node.textContent=text;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),1800)}
  function requireLogin(action){if(loggedIn()){action();return}const sheet=window.openWechatLogin();sheet.addEventListener('close',()=>{if(sheet.returnValue==='success'){setLoggedIn(true);action()}},{once:true})}
  window.XWAccount={profile,saveProfile,loggedIn,setLoggedIn,maskPhone,favorites,saveFavorites,toggleFavorite,toast,requireLogin};
})();
