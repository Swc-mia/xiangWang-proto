(() => {
  function mount(root, {multiple=false, enabledOnly=false, placeholder='全部品类', values=[], onChange=()=>{}}={}) {
    let selected = new Set(values.filter(Boolean));
    root.className = 'multi';
    root.innerHTML = '<button class="multi-trigger" type="button" aria-expanded="false"><span></span></button><div class="multi-menu"></div>';
    const trigger = root.querySelector('button'), menu = root.querySelector('.multi-menu');
    function close() { root.classList.remove('open'); trigger.setAttribute('aria-expanded','false'); }
    function paint() {
      trigger.querySelector('span').textContent = selected.size ? [...selected].map(ProductCategories.label).join('、') : placeholder;
      const choices = ProductCategories.list().filter(item => !enabledOnly || item.enabled || selected.has(item.id));
      menu.innerHTML = choices.map(item => '<label class="multi-option"><input type="'+(multiple?'checkbox':'radio')+'" name="'+root.id+'-category" value="'+ProductCategories.escape(item.id)+'" '+(selected.has(item.id)?'checked':'')+'><span>'+ProductCategories.escape(item.name)+(item.enabled?'':'（已停用）')+'</span></label>').join('') || '<div class="multi-option">暂无可选品类</div>';
    }
    trigger.onclick = () => { const open = root.classList.toggle('open'); trigger.setAttribute('aria-expanded',String(open)); };
    menu.onchange = event => {
      const {value,checked} = event.target;
      if (multiple) checked ? selected.add(value) : selected.delete(value);
      else { selected = new Set([value]); close(); }
      paint();
      if (multiple) [...menu.querySelectorAll('input')].find(input=>input.value===value)?.focus();
      else trigger.focus();
      onChange([...selected]);
    };
    document.addEventListener('click', event => { if (!root.contains(event.target)) close(); });
    root.addEventListener('keydown', event => { if (event.key === 'Escape') { close(); trigger.focus(); } });
    paint();
    return {values:()=>[...selected], value:()=>[...selected][0]||'', set(next){selected=new Set((Array.isArray(next)?next:[next]).filter(Boolean));paint()}, clear(){selected.clear();paint()}, close};
  }
  window.AdminCategoryPicker = {mount};
})();
