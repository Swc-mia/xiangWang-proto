(function () {
  var style = document.createElement('style');
  style.textContent = '.center-confirm{position:absolute!important;z-index:40!important;left:36px!important;right:36px!important;top:50%!important;bottom:auto!important;width:auto!important;margin:0!important;padding:20px!important;border-radius:8px!important;background:#fff!important;opacity:0!important;pointer-events:none!important;transform:translateY(-50%)!important;transition:opacity .18s!important;box-shadow:0 10px 30px rgba(0,0,0,.12)!important}.center-confirm.open{opacity:1!important;pointer-events:auto!important;transform:translateY(-50%)!important}.center-confirm .work-status-head{height:auto!important;margin:0 0 8px!important;border:0!important}.center-confirm .work-status-head strong,.center-confirm>h3{margin:0!important;font-size:17px!important;line-height:1.4!important}.center-confirm .work-status-head button{display:none!important}.center-confirm>p{min-height:0!important;margin:0 0 18px!important;padding:0!important;color:#8A8683!important;font-size:13px!important;line-height:1.6!important}.center-confirm .work-status-actions,.center-confirm .confirm-dialog-actions{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}.center-confirm .work-status-actions .btn,.center-confirm .confirm-dialog-actions .btn{width:100%!important;height:42px!important}.center-confirm.single-action .work-status-actions,.center-confirm.single-action .confirm-dialog-actions{grid-template-columns:1fr!important}';
  document.head.appendChild(style);

  function init() {
    document.querySelectorAll('#workStatusSheet,#submissionActionSheet').forEach(function (dialog) {
      dialog.classList.add('center-confirm');
      var title = dialog.querySelector('h3,.work-status-head strong');
      var confirm = dialog.querySelector('.work-status-actions .primary,.confirm-dialog-actions .primary');
      function sync() {
        var reason = title && title.textContent.trim() === '驳回原因';
        dialog.classList.toggle('single-action', reason);
        if (reason && confirm) confirm.textContent = '我知道了';
      }
      document.addEventListener('click', function () { setTimeout(sync, 0); }, true);
      sync();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
