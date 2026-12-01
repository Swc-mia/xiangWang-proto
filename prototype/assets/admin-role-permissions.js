(function () {
  function adapt() {
  var descriptions = {
    content: ['负责商品资料与品牌内容维护', '2 个页面'],
    operation: ['负责商品、订单与配送配置', '4 个页面'],
    service: ['负责用户查询和订单协助', '2 个页面']
  };
  document.querySelectorAll('#roleRows tr[data-key]').forEach(function (row) {
    var value = descriptions[row.dataset.key];
    if (!value) return;
    row.querySelector('.role-description').textContent = value[0];
    row.querySelector('.permission-summary').textContent = value[1];
  });

  var permissions = [
    ['工作台', [['workbench.html', '工作台']]],
    ['商品管理', [['product-data.html', '品类管理'], ['product-list.html', '商品列表']]],
    ['订单管理', [['order-list.html', '订单列表'], ['shipping-config.html', '配送配置']]],
    ['用户管理', [['user-list.html', '用户列表']]],
    ['数据报表', [['channel-stats.html', '渠道统计'], ['daily-stats.html', '每日统计'], ['product-stats.html', '商品统计']]],
    ['系统管理', [['system-config.html', '系统配置'], ['account-list.html', '账号管理'], ['role-permissions.html', '角色权限']]]
  ];
  var list = document.querySelector('.page-permission-list');
  if (list) {
    list.innerHTML = permissions.map(function (group) {
      return '<div class="page-permission-row"><b>' + group[0] + '</b><div class="page-checks">' + group[1].map(function (item) {
        return '<label><input class="page-check" type="checkbox" value="' + item[0] + '">' + item[1] + '</label>';
      }).join('') + '</div></div>';
    }).join('');
  }

  var rolePermissions = {
    super: permissions.flatMap(function (group) { return group[1].map(function (item) { return item[0]; }); }),
    content: ['product-list.html', 'system-config.html'],
    operation: ['product-data.html', 'product-list.html', 'order-list.html', 'shipping-config.html'],
    service: ['user-list.html', 'order-list.html']
  };
  var activeRoleRow = null;
  var permissionModal = document.getElementById('permissionModal');
  var selectAll = document.getElementById('pageSelectAll');
  var savePages = document.getElementById('savePages');

  function syncCount() {
    var boxes = Array.from(document.querySelectorAll('.page-check'));
    var checked = boxes.filter(function (box) { return box.checked; }).length;
    document.getElementById('selectedPageCount').textContent = '已选 ' + checked + ' 个页面';
    selectAll.checked = checked === boxes.length;
    selectAll.indeterminate = checked > 0 && checked < boxes.length;
  }

  document.getElementById('roleRows').addEventListener('click', function (event) {
    var action = event.target.closest('.permission-action');
    if (!action) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    activeRoleRow = action.closest('tr');
    var locked = activeRoleRow.dataset.locked === 'true';
    var selected = rolePermissions[activeRoleRow.dataset.key] || [];
    document.getElementById('permissionTitle').textContent = locked ? '查看菜单页面权限' : '配置菜单页面权限';
    document.getElementById('permissionRole').textContent = activeRoleRow.dataset.name;
    document.querySelectorAll('.page-check').forEach(function (box) {
      box.checked = selected.includes(box.value);
      box.disabled = locked;
    });
    selectAll.disabled = locked;
    savePages.disabled = locked;
    syncCount();
    permissionModal.classList.add('show');
  }, true);

  selectAll.onchange = function () {
    document.querySelectorAll('.page-check').forEach(function (box) { box.checked = selectAll.checked; });
    syncCount();
  };
  document.querySelectorAll('.page-check').forEach(function (box) { box.onchange = syncCount; });
  savePages.onclick = function () {
    var selected = Array.from(document.querySelectorAll('.page-check:checked')).map(function (box) { return box.value; });
    rolePermissions[activeRoleRow.dataset.key] = selected;
    activeRoleRow.querySelector('.permission-summary').textContent = selected.length + ' 个页面';
    permissionModal.classList.remove('show');
    var toast = document.getElementById('toast');
    toast.textContent = '菜单页面权限已保存';
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 1600);
  };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', adapt);
  else adapt();
})();
