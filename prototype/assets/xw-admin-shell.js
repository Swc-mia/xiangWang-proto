/* 湘旺管理后台公共脚本（Ant Design 4 样式版）：
   1. 侧栏：品牌行 + 收起按钮、菜单（只有一个页面的菜单直接放一级）、左下角账号，渲染到 #xwSider
   2. XWAnt：全局提示 message、确认弹窗 confirm、弹窗开关 openModal/closeModal、页签指示条 inkBar、分页 pager
   3. 自动把 select.ant-input 换成 Ant Design 下拉选择框、.ant-picker-range 换成日期范围选择器；动态内容可调 XWAnt.enhance(root) */
(function () {
  var I = function (n) { return window.XWIcons ? XWIcons.get(n) : ''; };
  var file = decodeURIComponent((location.pathname || '').split('/').pop() || '');
  var MENU = [
    { label: '工作台', icon: 'appstore', href: 'workbench.html' },
    { label: '录入订单', icon: 'shopping-cart', href: 'order-create.html' },
    { label: '订单管理', icon: 'profile', href: 'order-list.html', related: ['order-detail.html'] },
    { label: '商品管理', icon: 'shopping', items: [['product-data.html', '品类管理'], ['product-list.html', '商品列表', ['product-form.html']], ['shipping-config.html', '配送配置']] },
    { label: '数据中心', icon: 'bar-chart', items: [['analytics-overview.html', '经营概览'], ['product-analysis.html', '商品分析'], ['user-analysis.html', '用户分析']] },
    { label: '用户管理', icon: 'user', href: 'user-list.html', related: ['user-detail.html'] },
    { label: '系统管理', icon: 'setting', items: [['system-config.html', '系统配置'], ['account-list.html', '账号管理'], ['role-permissions.html', '角色权限']] }
  ];
  var AUTO_COLLAPSE = ['order-create.html', 'order-list.html'];
  var hit = function (href, related) { return href === file || (related || []).indexOf(file) > -1; };
  function item(href, label, icon, related) {
    return '<li class="ant-menu-item' + (hit(href, related) ? ' ant-menu-item-selected' : '') + '" role="menuitem"><a href="' + href + '">' + (icon ? I(icon) : '') + '<span class="ant-menu-title-content">' + label + '</span></a></li>';
  }
  function renderSider(el) {
    var openSaved = JSON.parse(localStorage.getItem('xw-menu-open') || '[]');
    el.className = 'xw-sider';
    el.innerHTML = '<div class="xw-brand"><span class="xw-brand-name"><img src="../../assets/brand/wang-mark.svg" alt="">湘旺槟榔</span><button class="xw-fold" type="button" aria-label="收起侧栏" title="收起侧栏">' + I('menu-fold') + '</button></div>'
      + '<div class="xw-menu-wrap"><ul class="ant-menu ant-menu-root ant-menu-inline ant-menu-light" role="menu">' + MENU.map(function (g) {
        if (g.href) return item(g.href, g.label, g.icon, g.related);
        var active = g.items.some(function (x) { return hit(x[0], x[2]); }), open = active || openSaved.indexOf(g.label) > -1;
        return '<li class="ant-menu-submenu ant-menu-submenu-inline' + (open ? ' ant-menu-submenu-open' : '') + (active ? ' ant-menu-submenu-selected' : '') + '" data-group="' + g.label + '"><div class="ant-menu-submenu-title" role="button">' + I(g.icon) + '<span class="ant-menu-title-content">' + g.label + '</span><i class="ant-menu-submenu-arrow"></i></div>'
          + '<ul class="ant-menu ant-menu-sub ant-menu-inline' + (open ? '' : ' ant-menu-hidden') + '">' + g.items.map(function (x) { return item(x[0], x[1], '', x[2]); }).join('') + '</ul></li>';
      }).join('') + '</ul></div>'
      + '<div class="xw-account" role="button" tabindex="0"><span class="xw-avatar">' + (localStorage.getItem('xw-admin-avatar') ? '<img src="' + localStorage.getItem('xw-admin-avatar') + '" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">' : '管') + '</span><span class="name">admin</span><span class="role">超级管理员</span>'
      + '<div class="ant-dropdown xw-account-menu" hidden><ul class="ant-dropdown-menu ant-dropdown-menu-root ant-dropdown-menu-vertical"><li class="ant-dropdown-menu-item" data-go="profile">' + I('user') + '<span>个人设置</span></li><li class="ant-dropdown-menu-item-divider"></li><li class="ant-dropdown-menu-item ant-dropdown-menu-item-danger" data-go="logout">' + I('logout') + '<span>退出登录</span></li></ul></div></div>';
    el.addEventListener('click', function (e) {
      var title = e.target.closest('.ant-menu-submenu-title');
      if (title && !el.closest('.xw-layout').classList.contains('collapsed')) {
        var li = title.parentElement, sub = li.querySelector('.ant-menu-sub'), open = !li.classList.contains('ant-menu-submenu-open');
        li.classList.toggle('ant-menu-submenu-open', open); sub.classList.toggle('ant-menu-hidden', !open);
        var list = Array.prototype.map.call(el.querySelectorAll('.ant-menu-submenu-open'), function (x) { return x.dataset.group; });
        localStorage.setItem('xw-menu-open', JSON.stringify(list));
      }
      // 左下角账号：点开向上展开个人设置、退出登录（同 desi）
      var menuItem = e.target.closest('[data-go]'), account = e.target.closest('.xw-account'), menu = el.querySelector('.xw-account-menu');
      if (menuItem) {
        menu.hidden = true;
        if (menuItem.dataset.go === 'profile') location.href = 'profile.html';
        else confirm({ title: '退出登录', content: '确定退出当前账号？', okText: '退出', onOk: function () { location.href = 'login.html'; } });
        return;
      }
      if (account) { menu.hidden = !menu.hidden; return; }
      if (e.target.closest('.xw-fold')) {
        var layout = el.closest('.xw-layout'), collapsed = layout.classList.toggle('collapsed');
        if (AUTO_COLLAPSE.indexOf(file) < 0) localStorage.setItem('xw-sider-collapsed', collapsed ? '1' : '0');
        el.querySelector('.xw-fold').innerHTML = I(collapsed ? 'menu-unfold' : 'menu-fold');
      }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.xw-account')) el.querySelector('.xw-account-menu').hidden = true; });
    // 录入订单、订单管理内容较宽：进入时默认收起侧栏，在这两页展开 / 收起不影响其他页面的记忆
    if (AUTO_COLLAPSE.indexOf(file) > -1 || localStorage.getItem('xw-sider-collapsed') === '1') { el.closest('.xw-layout').classList.add('collapsed'); el.querySelector('.xw-fold').innerHTML = I('menu-unfold'); }
    // 侧栏收起时（同 desi / antd 收起菜单）：鼠标移到有二级的菜单上，右侧弹出二级菜单（标题 + 子项，可点击跳转）；一级单页菜单弹出名称提示
    var pop = document.createElement('div'), timer = 0;
    pop.className = 'xw-menu-pop'; pop.hidden = true; document.body.appendChild(pop);
    var hide = function () { timer = setTimeout(function () { pop.hidden = true; }, 150); };
    el.addEventListener('mouseover', function (e) {
      var li = e.target.closest('.ant-menu-root > li');
      if (!li || !el.closest('.xw-layout').classList.contains('collapsed')) return;
      clearTimeout(timer);
      var g = MENU[Array.prototype.indexOf.call(li.parentElement.children, li)], r = li.getBoundingClientRect();
      pop.className = 'xw-menu-pop' + (g.items ? '' : ' tip');
      pop.innerHTML = g.items
        ? '<div class="xw-menu-pop-title">' + g.label + '</div><ul>' + g.items.map(function (x) { return '<li' + (hit(x[0], x[2]) ? ' class="ant-menu-item-selected"' : '') + '><a href="' + x[0] + '">' + x[1] + '</a></li>'; }).join('') + '</ul>'
        : g.label;
      pop.hidden = false;
      pop.style.left = r.right + 12 + 'px';
      pop.style.top = (g.items ? Math.min(r.top, window.innerHeight - pop.offsetHeight - 8) : r.top + (r.height - pop.offsetHeight) / 2) + 'px';
    });
    el.addEventListener('mouseout', function (e) { if (e.target.closest('.ant-menu-root > li') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.ant-menu-root > li') === e.target.closest('.ant-menu-root > li'))) hide(); });
    pop.addEventListener('mouseenter', function () { clearTimeout(timer); });
    pop.addEventListener('mouseleave', hide);
    el.querySelector('.xw-fold').addEventListener('click', function () { pop.hidden = true; });
  }

  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // 全局提示：type 为 success / error / warning / info
  function message(text, type) {
    type = type || 'success';
    var box = document.querySelector('.ant-message');
    if (!box) { box = document.createElement('div'); box.className = 'ant-message'; box.innerHTML = '<div></div>'; document.body.appendChild(box); }
    var icon = { success: 'check-circle', error: 'close-circle', warning: 'exclamation-circle', info: 'info-circle' }[type];
    var n = document.createElement('div'); n.className = 'ant-message-notice';
    n.innerHTML = '<div class="ant-message-notice-content"><div class="ant-message-custom-content ant-message-' + type + '">' + I(icon) + '<span>' + esc(text) + '</span></div></div>';
    box.firstChild.appendChild(n);
    setTimeout(function () { n.remove(); }, 2000);
  }
  // 确认弹窗：{ title, content, okText, danger, onOk }
  function confirm(opt) {
    var root = document.createElement('div');
    root.innerHTML = '<div class="ant-modal-root"><div class="ant-modal-mask"></div><div class="ant-modal-wrap ant-modal-centered" role="dialog"><div class="ant-modal ant-modal-confirm ant-modal-confirm-confirm" style="width:416px"><div class="ant-modal-content"><div class="ant-modal-body"><div class="ant-modal-confirm-body-wrapper"><div class="ant-modal-confirm-body">'
      + I(opt.danger ? 'exclamation-circle' : 'question-circle') + '<span class="ant-modal-confirm-title">' + esc(opt.title) + '</span><div class="ant-modal-confirm-content">' + esc(opt.content || '') + '</div></div>'
      + '<div class="ant-modal-confirm-btns"><button type="button" class="ant-btn" data-x>取消</button><button type="button" class="ant-btn ant-btn-primary' + (opt.danger ? ' ant-btn-dangerous' : '') + '" data-ok>' + esc(opt.okText || '确定') + '</button></div></div></div></div></div></div></div>';
    document.body.appendChild(root);
    if (opt.danger) root.querySelector('.anticon').style.color = 'var(--ant-error-color)';
    var close = function () { root.remove(); };
    root.querySelector('[data-x]').onclick = close;
    root.querySelector('.ant-modal-wrap').onclick = function (e) { if (e.target === e.currentTarget) close(); };
    root.querySelector('[data-ok]').onclick = function () { close(); opt.onOk && opt.onOk(); };
  }
  // 页面里写好的弹窗（.ant-modal-root 带 id），点遮罩、关闭按钮、带 data-close 的按钮关闭
  function openModal(id) { var m = document.getElementById(id); m.hidden = false; }
  function closeModal(id) { var m = document.getElementById(id); m.hidden = true; }
  document.addEventListener('click', function (e) {
    var root = e.target.closest('.ant-modal-root[id]'); if (!root) return;
    if (e.target.closest('.ant-modal-close,[data-close]') || e.target.classList.contains('ant-modal-wrap')) root.hidden = true;
  });
  // 页签指示条：放到选中页签下方
  function inkBar(tabs) {
    var active = tabs.querySelector('.ant-tabs-tab-active'), bar = tabs.querySelector('.ant-tabs-ink-bar'), list = tabs.querySelector('.ant-tabs-nav-list');
    if (!active || !bar) return;
    bar.style.left = (active.offsetLeft - list.offsetLeft) + 'px'; bar.style.width = active.offsetWidth + 'px';
  }
  // 分页：rows 全部数据，render(当前页数据)，默认每页 10 条
  function pager(el, rows, render, size) {
    size = size || 10; var page = 1;
    function draw() {
      var pages = Math.max(1, Math.ceil(rows.length / size)); page = Math.min(page, pages);
      render(rows.slice((page - 1) * size, page * size));
      var html = '<li class="ant-pagination-total-text">共 ' + rows.length + ' 条</li><li class="ant-pagination-prev' + (page === 1 ? ' ant-pagination-disabled' : '') + '" data-p="' + (page - 1) + '"><button class="ant-pagination-item-link" type="button">' + I('left') + '</button></li>';
      for (var n = 1; n <= pages; n++) if (n === 1 || n === pages || Math.abs(n - page) <= 2) html += '<li class="ant-pagination-item' + (n === page ? ' ant-pagination-item-active' : '') + '" data-p="' + n + '"><a>' + n + '</a></li>';
      html += '<li class="ant-pagination-next' + (page === pages ? ' ant-pagination-disabled' : '') + '" data-p="' + (page + 1) + '"><button class="ant-pagination-item-link" type="button">' + I('right') + '</button></li>';
      html += '<li class="ant-pagination-options"><select class="ant-input" style="width:100px" aria-label="每页条数">' + [10, 20, 50].map(function (s) { return '<option value="' + s + '"' + (s === size ? ' selected' : '') + '>' + s + ' 条/页</option>'; }).join('') + '</select></li>';
      el.className = 'ant-pagination'; el.innerHTML = html;
    }
    // 列表页只滚动数据区（.scroll-body）：用户手动翻页、改每页条数后回到数据顶部（自动刷新保持原位置）
    function toTop(e) { var box = e.isTrusted && el.parentElement && el.parentElement.querySelector('.scroll-body'); if (box) box.scrollTop = 0; }
    el.onclick = function (e) { var li = e.target.closest('[data-p]'); if (li && !li.classList.contains('ant-pagination-disabled')) { page = Number(li.dataset.p); draw(); toTop(e); } };
    el.onchange = function (e) { size = Number(e.target.value); page = 1; draw(); toTop(e); };
    draw();
  }

  // 表头排序：给 th 加 data-sort="字段"；点一次降序、再点升序、第三次取消（回到默认顺序）；onChange({ key, dir })
  function sortable(thead, onChange) {
    var state = { key: '', dir: '' };
    var ths = Array.prototype.slice.call(thead.querySelectorAll('th[data-sort]'));
    ths.forEach(function (th) { th.classList.add('xw-sortable'); th.insertAdjacentHTML('beforeend', '<span class="xw-sorter" aria-hidden="true"><i class="up"></i><i class="down"></i></span>'); });
    function paint() { ths.forEach(function (th) { th.dataset.dir = th.dataset.sort === state.key ? state.dir : ''; th.title = th.dataset.dir === 'desc' ? '当前降序，点击升序' : th.dataset.dir === 'asc' ? '当前升序，点击取消排序' : '点击降序'; }); }
    thead.addEventListener('click', function (e) {
      var th = e.target.closest('th[data-sort]'); if (!th || e.target.closest('[data-tip]')) return;
      if (state.key !== th.dataset.sort) state = { key: th.dataset.sort, dir: 'desc' };
      else state.dir = state.dir === 'desc' ? 'asc' : state.dir === 'asc' ? '' : 'desc';
      if (!state.dir) state.key = '';
      paint(); onChange({ key: state.key, dir: state.dir });
    });
    paint();
    return state;
  }
  // 按排序状态返回新数组；getter 取排序值（数字或可比较的字符串）
  function sortRows(rows, state, getter) {
    if (!state.key || !state.dir) return rows.slice();
    return rows.slice().sort(function (a, b) { var x = getter(a, state.key), y = getter(b, state.key); var r = x > y ? 1 : x < y ? -1 : 0; return state.dir === 'asc' ? r : -r; });
  }

  /* ---------- 下拉选择框、日期范围选择器：自动增强 select.ant-input 和 .ant-picker-range ----------
     原生控件保留在 DOM 里（隐藏），页面照常读 .value、监听 change；脚本改 value / 重写 options 时显示自动同步。
     浮层挂到 body、position:fixed，不会被卡片 overflow 裁掉，z-index 高于弹窗。 */
  // 原型数据截止 2026-11-30，「今天」固定按这天算；接真实数据时改成当天日期
  var TODAY = '2026-11-30';
  var widgets = [], current = null;
  var fire = function (el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  var syncAll = function () { widgets = widgets.filter(function (w) { return w.alive(); }); widgets.forEach(function (w) { w.sync(); }); if (current && !current.alive()) current.close(); };
  // 浮层定位：默认在下方左对齐，下方放不下且上方放得下时翻到上方，右侧超出屏幕时左移
  function place(anchor, pop) {
    var r = anchor.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth, top = r.bottom + 4;
    if (top + h > innerHeight - 8 && r.top - 4 - h > 8) top = r.top - 4 - h;
    pop.style.top = top + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  }

  // 下拉选择框：选项超过 6 个时浮层顶部带搜索框
  function enhanceSelect(sel) {
    if (sel.multiple || sel.size > 1) return;
    sel.dataset.xw = '1';
    var box = document.createElement('div'), dd = null, shown = [], active = -1;
    box.className = ('ant-select ant-select-single ant-select-show-arrow xw-select ' + sel.className.replace(/\bant-input\b/, '')).trim();
    if (sel.getAttribute('style')) box.setAttribute('style', sel.getAttribute('style'));
    box.innerHTML = '<div class="ant-select-selector" tabindex="0" role="combobox" aria-haspopup="listbox" aria-expanded="false"><span class="ant-select-selection-item"></span></div><span class="ant-select-arrow" aria-hidden="true">' + I('down') + '</span>';
    // 原生 select 放进新组件里透明铺底：表单校验（reportValidity）提示能定位到组件下方
    sel.parentNode.insertBefore(box, sel); box.appendChild(sel); sel.tabIndex = -1;
    var selector = box.firstChild, item = selector.firstChild, label = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    selector.setAttribute('aria-label', sel.getAttribute('aria-label') || (label ? label.textContent : ''));
    var api = {
      alive: function () { return document.contains(box); },
      contains: function (t) { return box.contains(t) || (dd && dd.contains(t)); },
      sync: function () {
        var o = sel.options[sel.selectedIndex], text = o ? o.text : '', cls = text && !(o.value === '' && /^请选择/.test(text)) ? 'ant-select-selection-item' : 'ant-select-selection-placeholder';
        if (!text) text = sel.getAttribute('placeholder') || '请选择';
        if (item.textContent !== text) { item.textContent = text; item.title = text; }
        if (item.className !== cls) item.className = cls;
        if (box.classList.contains('ant-select-disabled') !== sel.disabled) { box.classList.toggle('ant-select-disabled', sel.disabled); selector.tabIndex = sel.disabled ? -1 : 0; }
        if (box.hidden !== sel.hidden) box.hidden = sel.hidden;
      },
      close: function () {
        if (!dd) return;
        dd.remove(); dd = null; current = null;
        box.classList.remove('ant-select-open'); selector.setAttribute('aria-expanded', 'false');
        if (document.activeElement !== selector) box.classList.remove('ant-select-focused');
      },
      place: function () { if (dd) place(box, dd); }
    };
    function paintActive() {
      Array.prototype.forEach.call(dd.querySelectorAll('.ant-select-item'), function (n, k) { n.classList.toggle('ant-select-item-option-active', k === active); if (k === active) n.scrollIntoView({ block: 'nearest' }); });
    }
    function list(q) {
      q = q.trim().toLowerCase();
      shown = Array.prototype.filter.call(sel.options, function (o) { return !q || o.text.toLowerCase().indexOf(q) > -1; }).map(function (o) { return o.index; });
      dd.querySelector('.xw-select-list').innerHTML = shown.map(function (i) {
        var o = sel.options[i], on = i === sel.selectedIndex;
        return '<div class="ant-select-item ant-select-item-option' + (on ? ' ant-select-item-option-selected' : '') + (o.disabled ? ' ant-select-item-option-disabled' : '') + '" data-i="' + i + '" role="option" title="' + esc(o.text) + '"><div class="ant-select-item-option-content">' + esc(o.text) + '</div>' + (on ? '<span class="ant-select-item-option-state">' + I('check') + '</span>' : '') + '</div>';
      }).join('') || '<div class="xw-select-empty">无匹配选项</div>';
      active = Math.max(0, shown.indexOf(sel.selectedIndex)); if (!shown.length) active = -1;
      paintActive();
    }
    function choose(i) {
      var changed = sel.selectedIndex !== i;
      sel.selectedIndex = i; api.close(); selector.focus(); api.sync();
      if (changed) fire(sel);
    }
    function open() {
      if (sel.disabled || dd) return;
      if (current) current.close();
      current = api;
      var search = sel.options.length > 6;
      dd = document.createElement('div');
      dd.className = 'ant-select-dropdown ant-select-dropdown-placement-bottomLeft xw-pop xw-select-dropdown';
      dd.innerHTML = (search ? '<div class="xw-select-search"><input class="ant-input" placeholder="输入关键字筛选" autocomplete="off"></div>' : '') + '<div class="xw-select-list" role="listbox"></div>';
      dd.style.minWidth = box.offsetWidth + 'px';
      document.body.appendChild(dd);
      box.classList.add('ant-select-open', 'ant-select-focused'); selector.setAttribute('aria-expanded', 'true');
      list(''); place(box, dd);
      dd.addEventListener('mousedown', function (e) { if (!e.target.closest('input')) e.preventDefault(); });
      dd.addEventListener('click', function (e) { var n = e.target.closest('[data-i]'); if (n && !n.classList.contains('ant-select-item-option-disabled')) choose(Number(n.dataset.i)); });
      dd.addEventListener('mousemove', function (e) { var n = e.target.closest('[data-i]'); if (n && shown.indexOf(Number(n.dataset.i)) !== active) { active = shown.indexOf(Number(n.dataset.i)); paintActive(); } });
      if (search) { var input = dd.querySelector('input'); input.focus(); input.oninput = function () { list(input.value); }; input.onkeydown = keys; }
    }
    // 键盘：上下移动、回车选中、Esc 关闭、Tab 离开时关闭
    function keys(e) {
      if (!dd) { if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].indexOf(e.key) > -1) { e.preventDefault(); open(); } return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!shown.length) return;
        var step = e.key === 'ArrowDown' ? 1 : -1, n = active;
        for (var k = 0; k < shown.length; k++) { n = (n + step + shown.length) % shown.length; if (!sel.options[shown[n]].disabled) break; }
        active = n; paintActive();
      } else if (e.key === 'Enter') { e.preventDefault(); if (active > -1 && !sel.options[shown[active]].disabled) choose(shown[active]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); api.close(); selector.focus(); }
      else if (e.key === 'Tab') api.close();
    }
    box.addEventListener('click', function () { if (dd) { api.close(); selector.focus(); } else { selector.focus(); open(); } });
    selector.addEventListener('keydown', keys);
    selector.addEventListener('focus', function () { box.classList.add('ant-select-focused'); });
    selector.addEventListener('blur', function () { if (!dd) box.classList.remove('ant-select-focused'); });
    widgets.push(api); api.sync();
  }

  /* 日期范围选择器：并排两个月，先点开始再点结束；底部快捷选项；有 min / max 时范围外不可选（min / max 只限日期）
     默认带时间：右侧时间列分别选开始、结束时间（默认 00:00、23:59），点「确定」才回填；
     原生 input 改成隐藏的 text，值为「yyyy-mm-dd HH:mm」，页面可直接按字符串比较到分钟。
     .ant-picker-range 加 data-date-only 时只选日期（数据中心按天统计），选完结束日期直接回填「yyyy-mm-dd」。 */
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (y, m, d) { var t = new Date(Date.UTC(y, m, d)); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  var parse = function (s) { var p = s.split('-'); return { y: +p[0], m: p[1] - 1, d: +p[2] }; };
  var addDays = function (s, n) { var p = parse(s); return ymd(p.y, p.m, p.d + n); };
  var PRESETS = [['今天', TODAY, TODAY], ['昨天', addDays(TODAY, -1), addDays(TODAY, -1)], ['近 7 天', addDays(TODAY, -6), TODAY], ['近 30 天', addDays(TODAY, -29), TODAY], ['本月', TODAY.slice(0, 8) + '01', TODAY]];
  var SWAP = '<span role="img" class="anticon anticon-swap-right"><svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M873.1 596.2l-164-208A32 32 0 00684 376h-64.8c-6.7 0-10.4 7.7-6.3 13l144.3 183H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h695.9c26.8 0 41.7-30.8 25.2-51.8z"></path></svg></span>';
  function enhancePicker(el) {
    var dates = el.querySelectorAll('input[type="date"]'); if (dates.length < 2) return;
    var withTime = !el.hasAttribute('data-date-only');
    el.dataset.xw = '1'; el.classList.add('xw-range'); if (withTime) el.classList.add('xw-range-time');
    var from = dates[0], to = dates[1];
    if (withTime) { from.type = 'text'; to.type = 'text'; }
    var text = function (n, ph) {
      var t = document.createElement('input'); t.readOnly = true; t.placeholder = ph; t.size = withTime ? 16 : 12; t.autocomplete = 'off';
      t.setAttribute('aria-label', n.getAttribute('aria-label') || ph);
      n.classList.add('xw-native'); n.tabIndex = -1; n.parentNode.insertBefore(t, n); return t;
    };
    var tFrom = text(from, withTime ? '开始时间' : '开始日期'), tTo = text(to, withTime ? '结束时间' : '结束日期'), sep = el.querySelector('.ant-picker-range-separator');
    if (sep) sep.innerHTML = '<span class="ant-picker-separator">' + SWAP + '</span>';
    el.insertAdjacentHTML('beforeend', '<div class="ant-picker-active-bar"></div><span class="ant-picker-suffix">' + I('calendar') + '</span><span class="ant-picker-clear" role="button" title="清除">' + I('close-circle') + '</span>');
    var bar = el.querySelector('.ant-picker-active-bar'), clear = el.querySelector('.ant-picker-clear');
    // 打开期间的草稿：start / end 已选日期，side 正在选开始还是结束，view 左侧月份，mode 日期 / 月份 / 年份面板
    // 带时间时：startTime / endTime 草稿时间，timeSide 时间列正在改开始还是结束
    var dd = null, start = '', end = '', side = 'start', view = null, mode = 'date', modeSide = 0, panelYear = 0, hover = '';
    var startTime = '00:00', endTime = '23:59', timeSide = 'start';
    var min = function () { return from.min || to.min || ''; }, max = function () { return to.max || from.max || ''; };
    var out = function (d) { return (min() && d < min()) || (max() && d > max()); };
    var api = {
      alive: function () { return document.contains(el); },
      contains: function (t) { return el.contains(t) || (dd && dd.contains(t)); },
      sync: function () {
        if (!dd) { if (tFrom.value !== from.value) tFrom.value = from.value; if (tTo.value !== to.value) tTo.value = to.value; }
        var empty = !(from.value || to.value) || from.disabled;
        if (clear.hidden !== empty) clear.hidden = empty;
        if (el.classList.contains('ant-picker-disabled') !== from.disabled) el.classList.toggle('ant-picker-disabled', from.disabled);
      },
      close: function () {
        if (!dd) return;
        dd.remove(); dd = null; current = null; hover = '';
        el.classList.remove('ant-picker-focused'); api.sync();
      },
      place: function () { if (dd) place(el, dd); }
    };
    function showDraft() {
      tFrom.value = start && withTime ? start + ' ' + startTime : start; tTo.value = end && withTime ? end + ' ' + endTime : end;
      var input = (side === 'end' ? tTo : tFrom).parentNode;
      bar.style.left = (side === 'end' ? tFrom.parentNode.offsetWidth + (sep ? sep.offsetWidth : 0) : 0) + 'px';
      bar.style.width = input.offsetWidth + 'px'; bar.style.position = 'absolute';
    }
    function header(prev, next, viewHtml) {
      return '<div class="ant-picker-header">'
        + '<button type="button" class="ant-picker-header-super-prev-btn" data-nav="' + prev[0] + '"' + (prev[2] ? '' : ' style="visibility:hidden"') + ' title="上一年"><span class="ant-picker-super-prev-icon"></span></button>'
        + (prev[1] ? '<button type="button" class="ant-picker-header-prev-btn" data-nav="' + prev[1] + '"' + (prev[2] ? '' : ' style="visibility:hidden"') + ' title="上个月"><span class="ant-picker-prev-icon"></span></button>' : '')
        + '<div class="ant-picker-header-view">' + viewHtml + '</div>'
        + (next[1] ? '<button type="button" class="ant-picker-header-next-btn" data-nav="' + next[1] + '"' + (next[2] ? '' : ' style="visibility:hidden"') + ' title="下个月"><span class="ant-picker-next-icon"></span></button>' : '')
        + '<button type="button" class="ant-picker-header-super-next-btn" data-nav="' + next[0] + '"' + (next[2] ? '' : ' style="visibility:hidden"') + ' title="下一年"><span class="ant-picker-super-next-icon"></span></button></div>';
    }
    function datePanel(k) {
      var y = view.y, m = view.m + k, first = parse(ymd(y, m, 1)), offset = (new Date(Date.UTC(first.y, first.m, 1)).getUTCDay() + 6) % 7, rows = '';
      for (var r = 0; r < 6; r++) {
        rows += '<tr>';
        for (var c = 0; c < 7; c++) { var d = ymd(first.y, first.m, r * 7 + c - offset + 1); rows += '<td class="ant-picker-cell' + (parse(d).m === first.m ? ' ant-picker-cell-in-view' : '') + '" data-date="' + d + '" title="' + d + '"><div class="ant-picker-cell-inner">' + parse(d).d + '</div></td>'; }
        rows += '</tr>';
      }
      return '<div class="ant-picker-panel"><div class="ant-picker-date-panel">'
        + header(['-12', '-1', k === 0], ['12', '1', k === 1], '<button type="button" class="ant-picker-year-btn" data-mode="year" data-side="' + k + '">' + first.y + '年</button><button type="button" class="ant-picker-month-btn" data-mode="month" data-side="' + k + '">' + (first.m + 1) + '月</button>')
        + '<div class="ant-picker-body"><table class="ant-picker-content"><thead><tr><th>一</th><th>二</th><th>三</th><th>四</th><th>五</th><th>六</th><th>日</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
    }
    // 月份 / 年份面板：点表头的年、月进入，选好后回到日期面板
    function gridPanel() {
      var cur = parse(ymd(view.y, view.m + modeSide, 1)), cells = [], decade = Math.floor(panelYear / 10) * 10;
      if (mode === 'month') for (var i = 0; i < 12; i++) cells.push('<td class="ant-picker-cell ant-picker-cell-in-view' + (panelYear === cur.y && i === cur.m ? ' ant-picker-cell-selected' : '') + '" data-month="' + i + '"><div class="ant-picker-cell-inner">' + (i + 1) + '月</div></td>');
      else for (var j = decade - 1; j <= decade + 10; j++) cells.push('<td class="ant-picker-cell' + (j >= decade && j <= decade + 9 ? ' ant-picker-cell-in-view' : '') + (j === cur.y ? ' ant-picker-cell-selected' : '') + '" data-year="' + j + '"><div class="ant-picker-cell-inner">' + j + '</div></td>');
      var rows = ''; for (var r = 0; r < 4; r++) rows += '<tr>' + cells.slice(r * 3, r * 3 + 3).join('') + '</tr>';
      var step = mode === 'month' ? 1 : 10;
      return '<div class="ant-picker-panel"><div class="ant-picker-' + mode + '-panel">'
        + header(['y' + -step, '', true], ['y' + step, '', true], mode === 'month' ? '<button type="button" class="ant-picker-year-btn" data-mode="year" data-side="' + modeSide + '">' + panelYear + '年</button>' : '<button type="button" class="ant-picker-decade-btn">' + decade + '-' + (decade + 9) + '</button>')
        + '<div class="ant-picker-body"><table class="ant-picker-content"><tbody>' + rows + '</tbody></table></div></div></div>';
    }
    function render() {
      dd.innerHTML = '<div class="ant-picker-range-wrapper ant-picker-date-range-wrapper"><div class="ant-picker-panel-container"><div class="ant-picker-panels">'
        + (mode === 'date' ? datePanel(0) + datePanel(1) : gridPanel()) + (withTime ? '<div class="ant-picker-panel xw-time-holder"></div>' : '') + '</div>'
        + '<div class="ant-picker-footer"><ul class="ant-picker-ranges">' + PRESETS.map(function (p, i) {
          var f = min() && p[1] < min() ? min() : p[1], t = max() && p[2] > max() ? max() : p[2];
          return '<li class="ant-picker-preset' + (f > t ? ' xw-preset-disabled' : '') + '"><span class="ant-tag ant-tag-blue" data-preset="' + i + '">' + p[0] + '</span></li>';
        }).join('') + (withTime ? '<li class="ant-picker-ok"><button type="button" class="ant-btn ant-btn-primary ant-btn-sm" data-ok>确定</button></li>' : '') + '</ul></div></div></div>';
      paint(); paintTime();
    }
    // 时间列：顶部切换开始 / 结束，下面时、分两列；「确定」在开始、结束日期都选好且开始不晚于结束时可点
    function paintTime() {
      if (!withTime) return;
      var holder = dd.querySelector('.xw-time-holder'), cur = (timeSide === 'end' ? endTime : startTime).split(':');
      var column = function (unit, count, value) {
        var cells = '';
        for (var i = 0; i < count; i++) cells += '<li class="ant-picker-time-panel-cell' + (pad(i) === value ? ' ant-picker-time-panel-cell-selected' : '') + '" data-' + unit + '="' + pad(i) + '"><div class="ant-picker-time-panel-cell-inner">' + pad(i) + '</div></li>';
        return '<ul class="ant-picker-time-panel-column">' + cells + '</ul>';
      };
      holder.innerHTML = '<div class="ant-picker-time-panel"><div class="ant-picker-header xw-time-tabs">'
        + [['start', '开始', start, startTime], ['end', '结束', end, endTime]].map(function (s) { return '<button type="button" class="' + (timeSide === s[0] ? 'xw-time-tab-on' : '') + '" data-time-side="' + s[0] + '" title="' + (s[2] ? s[2] + ' ' : '') + s[3] + '">' + s[1] + ' ' + s[3] + '</button>'; }).join('')
        + '</div><div class="ant-picker-content">' + column('hour', 24, cur[0]) + column('minute', 60, cur[1]) + '</div></div>';
      Array.prototype.forEach.call(holder.querySelectorAll('.ant-picker-time-panel-column'), function (col) { var on = col.querySelector('.ant-picker-time-panel-cell-selected'); col.scrollTop = on ? on.offsetTop - col.firstChild.offsetTop : 0; });
      var ok = dd.querySelector('[data-ok]'), valid = start && end && start + ' ' + startTime <= end + ' ' + endTime;
      ok.disabled = !valid; ok.title = start && end && !valid ? '开始时间不能晚于结束时间' : '';
    }
    // 只改单元格样式（悬停预览区间时不重画面板）
    function paint() {
      var s = start, e = end;
      if (side === 'end' && s && !e && hover >= s) e = hover;
      Array.prototype.forEach.call(dd.querySelectorAll('td[data-date]'), function (td) {
        var d = td.dataset.date, cl = td.classList;
        cl.toggle('ant-picker-cell-disabled', !!out(d));
        cl.toggle('ant-picker-cell-today', d === TODAY);
        cl.toggle('ant-picker-cell-range-start', d === s);
        cl.toggle('ant-picker-cell-range-end', !!e && d === e);
        cl.toggle('ant-picker-cell-range-start-single', d === s && !e);
        cl.toggle('ant-picker-cell-in-range', !!(s && e) && d > s && d < e);
      });
    }
    function commit(f, t) {
      from.value = f; to.value = t; api.close();
      fire(from); fire(to);
    }
    function pick(d) {
      if (side === 'start' || !start || d < start) { start = d; end = ''; side = 'end'; timeSide = 'start'; }
      else if (!withTime) return commit(start, d);
      // 带时间：结束日期选好后不关闭，时间列切到结束时间；再点日期可改结束日期，点早于开始的日期重新选
      else { end = d; timeSide = 'end'; }
      showDraft(); paint(); paintTime();
    }
    function open(which) {
      if (from.disabled) return;
      if (!dd) {
        if (current) current.close();
        current = api;
        start = from.value.slice(0, 10); end = to.value.slice(0, 10); mode = 'date';
        startTime = from.value.slice(11, 16) || '00:00'; endTime = to.value.slice(11, 16) || '23:59';
        // 有开始日期时左侧显示开始月份；否则右侧显示结束日期（或今天）所在月份
        var base = parse(start || end || TODAY); view = from.value ? { y: base.y, m: base.m } : { y: base.y, m: base.m - 1 };
        dd = document.createElement('div');
        dd.className = 'ant-picker-dropdown ant-picker-dropdown-range ant-picker-dropdown-placement-bottomLeft xw-pop xw-range-dropdown';
        document.body.appendChild(dd);
        dd.addEventListener('mousedown', function (e) { e.preventDefault(); });
        dd.addEventListener('click', onPanelClick);
        dd.addEventListener('mouseover', function (e) { var td = e.target.closest('td[data-date]'), d = td ? td.dataset.date : ''; if (d !== hover) { hover = d; paint(); } });
        render(); place(el, dd);
        el.classList.add('ant-picker-focused');
      }
      side = which === 'end' && start ? 'end' : 'start'; timeSide = which === 'end' ? 'end' : 'start';
      showDraft(); paint(); paintTime();
    }
    function onPanelClick(e) {
      var t = e.target, n;
      // 快捷选项直接回填，带时间时开始 00:00、结束 23:59
      if ((n = t.closest('[data-preset]'))) { var p = PRESETS[n.dataset.preset], f = min() && p[1] < min() ? min() : p[1], to2 = max() && p[2] > max() ? max() : p[2]; if (f <= to2) commit(withTime ? f + ' 00:00' : f, withTime ? to2 + ' 23:59' : to2); return; }
      if ((n = t.closest('[data-ok]'))) { if (!n.disabled) commit(start + ' ' + startTime, end + ' ' + endTime); return; }
      if ((n = t.closest('[data-time-side]'))) { timeSide = n.dataset.timeSide; return paintTime(); }
      if ((n = t.closest('[data-hour], [data-minute]'))) {
        var hm = (timeSide === 'end' ? endTime : startTime).split(':'), v2 = n.dataset.hour ? n.dataset.hour + ':' + hm[1] : hm[0] + ':' + n.dataset.minute;
        if (timeSide === 'end') endTime = v2; else startTime = v2;
        showDraft(); return paintTime();
      }
      if ((n = t.closest('[data-nav]'))) {
        var v = n.dataset.nav;
        if (v.charAt(0) === 'y') panelYear += Number(v.slice(1)); else { var x = parse(ymd(view.y, view.m + Number(v), 1)); view = { y: x.y, m: x.m }; }
        return render();
      }
      if ((n = t.closest('[data-mode]'))) { if (mode === 'date') { modeSide = Number(n.dataset.side); panelYear = parse(ymd(view.y, view.m + modeSide, 1)).y; } mode = n.dataset.mode; return render(); }
      if ((n = t.closest('td[data-year]'))) { panelYear = Number(n.dataset.year); mode = 'month'; return render(); }
      if ((n = t.closest('td[data-month]'))) { var y = parse(ymd(panelYear, Number(n.dataset.month) - modeSide, 1)); view = { y: y.y, m: y.m }; mode = 'date'; return render(); }
      if ((n = t.closest('td[data-date]')) && !n.classList.contains('ant-picker-cell-disabled')) pick(n.dataset.date);
    }
    el.addEventListener('click', function (e) {
      if (e.target.closest('.ant-picker-clear')) {
        e.stopPropagation(); api.close(); from.value = ''; to.value = ''; fire(from); fire(to); api.sync(); return;
      }
      open(e.target.closest('.ant-picker-input') === tTo.parentNode ? 'end' : 'start');
    });
    widgets.push(api); api.sync();
  }

  // 增强 root 里未处理过的下拉框和日期范围框；页面动态插入内容后也可手动调用（同一元素不会重复增强）
  function enhance(root) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll('select.ant-input:not([data-xw])'), enhanceSelect);
    Array.prototype.forEach.call(root.querySelectorAll('.ant-picker-range:not([data-xw])'), enhancePicker);
  }
  // 点外面关闭、Esc 关闭、滚动 / 缩放时跟随；页面点击、输入后和定时同步显示（脚本直接改 value 不触发事件）
  document.addEventListener('mousedown', function (e) { if (current && !current.contains(e.target)) current.close(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && current) current.close(); });
  window.addEventListener('scroll', function () { if (current) current.place(); }, true);
  window.addEventListener('resize', function () { if (current) current.place(); });
  ['click', 'input', 'change'].forEach(function (t) { document.addEventListener(t, function () { setTimeout(syncAll, 0); }); });
  // 点 <label for> 时聚焦增强后的下拉框
  document.addEventListener('click', function (e) {
    var l = e.target.closest('label[for]'), t = l && document.getElementById(l.htmlFor);
    if (t && t.dataset.xw && t.tagName === 'SELECT') { e.preventDefault(); t.parentNode.querySelector('.ant-select-selector').focus(); }
  });

  // 订单详情抽屉：在订单管理、工作台等页面点「查看详情」等指向 order-detail.html 的链接，右侧滑出宽抽屉（内嵌详情页 ?embed=1），不离开当前列表；
  // Ctrl / ⌘ 点击仍新开页面；抽屉里改了订单（退款、核销、发货等）会写 localStorage，列表页靠 storage 事件自动刷新
  var EMBED = /[?&]embed=1/.test(location.search), drawer = null;
  if (EMBED) document.documentElement.classList.add('xw-embed');
  function openDrawer(href) {
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.className = 'xw-drawer-root';
      drawer.innerHTML = '<div class="xw-drawer-mask"></div><section class="xw-drawer" role="dialog" aria-modal="true" aria-label="订单详情"><header class="xw-drawer-head"><button class="xw-drawer-close" type="button" aria-label="关闭">' + I('close') + '</button><b>订单详情</b><div class="xw-drawer-actions"></div></header><iframe class="xw-drawer-body" title="订单详情"></iframe></section>';
      document.body.appendChild(drawer);
      drawer.querySelector('.xw-drawer-mask').onclick = drawer.querySelector('.xw-drawer-close').onclick = closeDrawer;
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(); });
      // 详情页的操作按钮显示在抽屉标题栏右侧：点击后通知内嵌页触发对应按钮（用 postMessage，本地 file:// 打开也可用）
      drawer.querySelector('.xw-drawer-actions').onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) drawer.querySelector('iframe').contentWindow.postMessage({ xwDrawerAct: Number(b.dataset.i) }, '*'); };
      window.addEventListener('message', function (e) {
        var d = e.data || {};
        if (d.xwDrawer === 'close') closeDrawer();
        if (d.xwDrawerActions) drawer.querySelector('.xw-drawer-actions').innerHTML = d.xwDrawerActions.map(function (a, i) { return '<button class="ant-btn ant-btn-round' + (a.primary ? ' ant-btn-primary' : '') + '" type="button" data-i="' + i + '">' + esc(a.text) + '</button>'; }).join('');
      });
    }
    drawer.querySelector('.xw-drawer-actions').innerHTML = '';
    var no = (href.match(/orderNo=([^&]+)/) || [])[1]; drawer.querySelector('.xw-drawer-head b').textContent = '订单详情' + (no ? ' · ' + decodeURIComponent(no) : '');
    drawer.querySelector('iframe').src = href + (href.indexOf('?') > -1 ? '&' : '?') + 'embed=1';
    drawer.hidden = false; document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { drawer.classList.add('open'); });
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open'); document.documentElement.style.overflow = '';
    setTimeout(function () { if (!drawer.classList.contains('open')) { drawer.hidden = true; drawer.querySelector('iframe').src = 'about:blank'; } }, 250);
    window.dispatchEvent(new Event('xw-drawer-close'));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
    var href = a.getAttribute('href');
    if (EMBED) {
      // 抽屉内：跳到其他页面（用户详情、商品编辑等）在外层窗口打开
      if (href && href.charAt(0) !== '#' && !/^javascript:/.test(href) && a.target !== '_blank') { e.preventDefault(); window.top.location.href = new URL(href, location.href).href; }
      return;
    }
    if (/^order-detail\.html/.test(href) && file !== 'order-detail.html' && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.target !== '_blank') { e.preventDefault(); openDrawer(href); }
  });
  if (EMBED) {
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.querySelector('.ant-modal-root:not([hidden])')) window.parent.postMessage({ xwDrawer: 'close' }, '*'); });
    // 把页面标题栏的操作按钮同步给外层抽屉（按钮变化时重发），外层点击后回传序号
    var sent = '';
    var syncActions = function () {
      var btns = Array.prototype.slice.call(document.querySelectorAll('.page-head .page-extra button:not([hidden])'));
      var list = btns.map(function (b) { return { text: b.textContent.trim(), primary: b.classList.contains('ant-btn-primary') }; }), json = JSON.stringify(list);
      if (json !== sent) { sent = json; window.parent.postMessage({ xwDrawerActions: list }, '*'); }
    };
    window.addEventListener('message', function (e) { var i = e.data && e.data.xwDrawerAct; if (i == null) return; var b = document.querySelectorAll('.page-head .page-extra button:not([hidden])')[i]; if (b) b.click(); });
    var watch = function () { syncActions(); new MutationObserver(syncActions).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  }

  // 通用悬浮提示：带 data-tip 的元素（如 ⓘ）鼠标移上去显示说明；数据中心页面由 admin-charts.js 自己处理
  var tipEl = null;
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]'); if (!t || window.XWCharts) return;
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'xw-tip'; document.body.appendChild(tipEl); }
    var move = function (ev) { tipEl.textContent = t.dataset.tip; tipEl.classList.add('show'); tipEl.style.left = Math.min(ev.clientX + 14, innerWidth - tipEl.offsetWidth - 8) + 'px'; tipEl.style.top = (ev.clientY + 14) + 'px'; };
    move(e); t.onmousemove = move; t.onmouseleave = function () { tipEl.classList.remove('show'); };
  });
  window.XWAnt = { sortable: sortable, sortRows: sortRows, message: message, confirm: confirm, openModal: openModal, closeModal: closeModal, inkBar: inkBar, pager: pager, esc: esc, icon: I, enhance: enhance, TODAY: TODAY, openDrawer: openDrawer, closeDrawer: closeDrawer };
  function mount() {
    var s = document.getElementById('xwSider'); if (s && !EMBED) renderSider(s);
    enhance(document);
    new MutationObserver(function () { enhance(document); syncAll(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    setInterval(syncAll, 300);
    // 弹窗右上角关闭图标
    Array.prototype.forEach.call(document.querySelectorAll('.ant-modal-close-x:empty'), function (x) { x.innerHTML = I('close'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
