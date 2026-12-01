(function () {
  function mountAdminNav() {
  var file = decodeURIComponent((location.pathname || '').split('/').pop() || '');
  if (!file || file === 'login.html') return;

  var groups = [
    { label: '工作台', icon: '台', href: 'workbench.html' },
    { label: '商品管理', icon: '商', items: [
      ['product-data.html', '品类管理'],
      ['product-list.html', '商品列表', ['product-form.html']]
    ] },
    { label: '订单管理', icon: '单', items: [
      ['order-list.html', '订单列表', ['order-detail.html']],
      ['shipping-config.html', '配送配置']
    ] },
    { label: '用户管理', icon: '用', items: [['user-list.html', '用户列表', ['user-detail.html']]] },
    { label: '数据报表', icon: '数', items: [
      ['channel-stats.html', '渠道统计'],
      ['daily-stats.html', '每日统计'],
      ['product-stats.html', '商品统计']
    ] },
    { label: '系统管理', icon: '系', items: [
      ['system-config.html', '系统配置'],
      ['account-list.html', '账号管理'],
      ['role-permissions.html', '角色权限']
    ] }
  ];

  function matches(item) {
    return Array.isArray(item) && (item[0] === file || (item[2] || []).indexOf(file) > -1);
  }
  function branchActive(group) {
    if (group.href) return matches([group.href, group.label]);
    return group.items.some(function (item) {
      return Array.isArray(item) ? matches(item) : item.items.some(matches);
    });
  }
  function regularItem(item) {
    if (Array.isArray(item)) return '<a class="nav-link' + (matches(item) ? ' active' : '') + '" href="' + item[0] + '">' + item[1] + '</a>';
    var open = item.items.some(matches);
    return '<div class="nav-subgroup' + (open ? ' open' : '') + '"><button class="nav-subhead" type="button"><span>' + item.label + '</span><span class="nav-caret">' + (open ? '⌃' : '⌄') + '</span></button><div class="nav-subchildren"' + (open ? '' : ' hidden') + '>' + item.items.map(regularItem).join('') + '</div></div>';
  }
  function regularGroup(group) {
    var open = branchActive(group);
    if (group.href) return '<a class="nav-head nav-section-head nav-page-head' + (open ? ' active' : '') + '" href="' + group.href + '"><span class="nav-label">' + group.label + '</span></a>';
    return '<section class="nav-group nav-section' + (open ? ' open' : '') + '"><button class="nav-head nav-section-head" type="button"><span class="nav-label">' + group.label + '</span><span class="nav-caret nav-chevron">' + (open ? '⌃' : '⌄') + '</span></button><div class="nav-children"' + (open ? '' : ' hidden') + '>' + group.items.map(regularItem).join('') + '</div></section>';
  }
  function psItem(item) {
    if (Array.isArray(item)) return '<a class="ps-nav-row ps-l2' + (matches(item) ? ' ps-active' : '') + '" href="' + item[0] + '"><span>' + item[1] + '</span></a>';
    var open = item.items.some(matches);
    return '<div class="ps-nav-branch' + (open ? ' ps-open' : '') + '"><div class="ps-nav-row ps-l2' + (open ? ' ps-current' : '') + '"><span>' + item.label + '</span><span class="ps-nav-caret">' + (open ? '⌃' : '⌄') + '</span></div><div class="ps-nav-children">' + item.items.map(function (entry) { return psItem(entry).replace('ps-l2', 'ps-l3'); }).join('') + '</div></div>';
  }
  function psGroup(group) {
    var open = branchActive(group);
    if (group.href) return '<a class="ps-nav-row ps-l1' + (open ? ' ps-active' : '') + '" href="' + group.href + '"><span>' + group.label + '</span></a>';
    return '<div class="ps-nav-branch' + (open ? ' ps-open' : '') + '"><div class="ps-nav-row ps-l1' + (open ? ' ps-current' : '') + '"><span>' + group.label + '</span><span class="ps-nav-caret">' + (open ? '⌃' : '⌄') + '</span></div><div class="ps-nav-children">' + group.items.map(psItem).join('') + '</div></div>';
  }

  var nav = document.querySelector('.side .nav, .side .side-nav');
  if (nav) {
    nav.innerHTML = groups.map(regularGroup).join('');
    nav.addEventListener('click', function (event) {
      var button = event.target.closest('.nav-head,.nav-subhead');
      if (!button || !nav.contains(button)) return;
      var children = button.nextElementSibling;
      if (!children) return;
      children.hidden = !children.hidden;
      button.parentElement.classList.toggle('open', !children.hidden);
      var caret = button.querySelector('.nav-caret');
      if (caret) caret.textContent = children.hidden ? '⌄' : '⌃';
    });
  }

  var psNav = document.getElementById('protoUnifiedNav');
  if (psNav) {
    psNav.innerHTML = groups.map(psGroup).join('');
    psNav.addEventListener('click', function (event) {
      var row = event.target.closest('.ps-nav-row');
      if (!row || !row.parentElement.classList.contains('ps-nav-branch') || row.parentElement.firstElementChild !== row) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      var branch = row.parentElement;
      var open = branch.classList.toggle('ps-open');
      var caret = row.querySelector('.ps-nav-caret');
      if (caret) caret.textContent = open ? '⌃' : '⌄';
    }, true);
  }

  var style = document.createElement('style');
  style.textContent = ''
    + '.side .nav-group.nav-section{display:block!important;margin:0 0 4px!important}'
    + '.side .nav-head.nav-section-head{appearance:none!important;width:100%!important;height:40px!important;padding:0 12px!important;border:0!important;background:transparent!important;color:#bec6d2!important;display:flex!important;align-items:center!important;text-align:left!important;border-radius:4px!important;font-size:14px!important;font-weight:600!important;line-height:40px!important}'
    + '.side .nav-head.nav-section-head:hover{background:#2b3039!important;color:#fff!important}'
    + '.side .nav-head.nav-page-head{text-decoration:none!important}.side .nav-head.nav-page-head.active{background:#811839!important;color:#fff!important}'
    + '.side .nav-label{display:block!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}'
    + '.side .nav-caret{display:block;margin-left:auto!important;color:#91a0b4!important}'
    + '.side .nav-children{padding:2px 0 5px!important}'
    + '.side .nav-children[hidden],.side .nav-subchildren[hidden]{display:none!important}'
    + '.side .nav-link{width:100%!important;height:36px!important;padding:0 10px 0 24px!important;border:0!important;background:transparent!important;color:#bec6d2!important;display:flex!important;align-items:center!important;text-decoration:none!important;text-align:left!important;border-radius:4px!important;font-size:13px!important;line-height:36px!important;white-space:nowrap!important}'
    + '.side .nav-link:hover{background:#2b3039!important;color:#fff!important}.side .nav-link.active{background:#811839!important;color:#fff!important;font-weight:600!important}'
    + '.nav-subhead{width:100%;height:34px;padding:0 10px 0 24px;border:0;background:transparent;color:#bec6d2;display:flex;align-items:center;text-align:left}.nav-subhead:hover{color:#fff}.nav-subchildren .nav-link{padding-left:40px!important}.app.collapsed .nav-subgroup{display:none}';
  document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mountAdminNav, 0); });
  else setTimeout(mountAdminNav, 0);
})();
