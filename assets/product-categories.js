(() => {
  const key = 'xiangwang-product-categories';
  const defaults = [
    {id:'hecheng', name:'和成天下', sort:1, enabled:true},
    {id:'gouqi', name:'枸杞', sort:2, enabled:true},
    {id:'kouweiwang', name:'口味王', sort:3, enabled:true},
    {id:'xiangwang', name:'湘旺槟榔', sort:4, enabled:true}
  ];
  const legacy = [{id:'mask',name:'口罩'},{id:'sticker',name:'香氛贴'},{id:'bag',name:'帆布包'},{id:'storage',name:'收纳袋'}];
  function list() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved) && saved.every(item => item && typeof item.id === 'string' && typeof item.name === 'string' && Number.isInteger(item.sort) && typeof item.enabled === 'boolean')) return saved.map(item => {
        const index = legacy.findIndex(old => old.id === item.id);
        return index < 0 ? item : {...item, id:defaults[index].id, name:item.name===legacy[index].name?defaults[index].name:item.name};
      }).sort((a,b) => a.sort-b.sort);
    } catch (_) {}
    return defaults.map(item => ({...item}));
  }
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.ProductCategories = {
    list, escape,
    active: () => list().filter(item => item.enabled),
    label: id => list().find(item => item.id === id)?.name || '未分类',
    save: items => localStorage.setItem(key, JSON.stringify(items)),
    hasProducts: id => defaults.some(item => item.id === id)
  };
})();
