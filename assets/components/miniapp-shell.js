(function () {
  var loginSheet, loginOptions, loginTimer, loginScroll;
  window.openWechatLogin = function (options) {
    loginOptions = options || {};
    if (!loginSheet) {
      loginSheet = document.createElement('dialog');
      loginSheet.className = 'wechat-login-sheet';
      loginSheet.setAttribute('tabindex', '-1');
      loginSheet.setAttribute('aria-labelledby', 'wechatLoginTitle');
      loginSheet.setAttribute('aria-describedby', 'wechatLoginDescription');
      loginSheet.innerHTML = '<div class="wechat-sheet-handle" aria-hidden="true"></div><header class="wechat-sheet-heading"><h2 id="wechatLoginTitle"><img class="xw-brand-mark" src="../../assets/brand/wang-mark.svg" alt="">登录湘旺槟榔</h2><button class="wechat-sheet-close" type="button" aria-label="关闭登录" autofocus>×</button></header><p id="wechatLoginDescription">登录后查看订单，管理个人账户。</p><div class="wechat-sheet-agreement"><input id="wechatAgreement" type="checkbox" aria-label="同意用户协议和隐私政策"><span><label for="wechatAgreement">我已阅读并同意</label> <a href="agreements.html">《用户协议》</a> <a href="agreements.html">《隐私政策》</a></span></div><button class="wechat-sheet-signin" id="wechatSignin" type="button" disabled>微信一键登录</button><p class="wechat-sheet-message" role="status" aria-live="polite"></p><div class="wechat-sheet-home-indicator" aria-hidden="true"></div>';
      document.body.appendChild(loginSheet);
      var consent = loginSheet.querySelector('input');
      var submit = loginSheet.querySelector('.wechat-sheet-signin');
      var message = loginSheet.querySelector('.wechat-sheet-message');
      loginSheet.setLoginState = function (state) {
        clearTimeout(loginTimer);
        var loading = state === 'loading';
        consent.disabled = loading;
        submit.disabled = loading || !consent.checked;
        submit.setAttribute('aria-busy', String(loading));
        submit.textContent = loading ? '登录中…' : '微信一键登录';
        message.textContent = state === 'failed' ? '登录失败，请重试' : state === 'cancelled' ? '已取消登录，可重新登录' : '';
      };
      consent.addEventListener('change', function () { loginSheet.setLoginState('default'); });
      loginSheet.querySelector('.wechat-sheet-close').onclick = function () { loginSheet.close(); };
      loginSheet.addEventListener('click', function (event) {
        var rect = loginSheet.getBoundingClientRect();
        if (event.target === loginSheet && (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right)) loginSheet.close();
      });
      loginSheet.addEventListener('close', function () {
        clearTimeout(loginTimer);
        document.documentElement.style.overflow = loginScroll;
        if (loginSheet.returnValue === 'success') {
          var target = loginOptions.returnPage || '';
          if (/^[a-z0-9-]+$/i.test(target) && !/^(wechat-login|login-required)$/.test(target) && location.pathname.split('/').pop() !== target + '.html') location.href = target + '.html';
          else if (loginOptions.onDismiss) loginOptions.onDismiss();
        } else if (loginOptions.onDismiss) loginOptions.onDismiss();
      });
      submit.addEventListener('click', function () {
        if (!consent.checked || submit.disabled) return;
        loginSheet.setLoginState('loading');
        // ponytail: HTML 原型模拟登录；正式小程序在此接入微信登录与服务端会话。
        loginTimer = setTimeout(function () {
          var invite = String(loginOptions.inviteCode || '').trim().toUpperCase();
          if (/^[A-Z0-9]{6,12}$/.test(invite)) {
            try { sessionStorage.setItem('pendingInviteCode', invite); } catch (_) {}
          }
          try { localStorage.setItem('xiangwang-auth-state', 'true'); } catch (_) { loginSheet.setLoginState('failed'); return; }
          window.dispatchEvent(new Event('xiangwang:authchange'));
          loginSheet.close('success');
        }, 650);
      });
    }
    if (!loginSheet.open) {
      loginSheet.querySelector('input').checked = false;
      loginSheet.setLoginState('default');
      loginSheet.returnValue = '';
      loginScroll = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      loginSheet.showModal();
      loginSheet.focus({ preventScroll: true });
    }
    return loginSheet;
  };
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || !/^(wechat-login|login-required)\.html(?:\?|$)/.test(link.getAttribute('href'))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var params = new URL(link.href).searchParams;
    window.openWechatLogin({ returnPage: params.get('return'), inviteCode: params.get('inviteCode') || params.get('invite') });
  }, true);
  function init() {
  var header = document.querySelector('header[data-h5-shell]');
  var accountShell = document.querySelector('[data-h5-account-shell], #h5Account');
  if (header && !accountShell) {
    accountShell = document.createElement('section');
    accountShell.setAttribute('data-h5-account-shell', '');
    document.body.appendChild(accountShell);
  }
  if (header) header.remove();
  document.documentElement.lang='zh-CN';
  document.documentElement.style.setProperty('--h5-shell', '0px', 'important');
  document.documentElement.style.setProperty('--h5-header', '0px', 'important');

  var page = location.pathname.split('/').pop();
  var tabs = [
    { file: 'home.html', label: '首页', icon: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1Z"/>' },
    { file: 'purchase.html', label: '商品分类', icon: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>' },
    { file: 'cart.html', label: '购物车', icon: '<path d="M5 8h14l-1 11.1a1.5 1.5 0 0 1-1.5 1.4h-9A1.5 1.5 0 0 1 6 19.1Z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>' },
    { file: 'my-home.html', label: '我的', icon: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.3-3.8 4-5.8 7.5-5.8s6.2 2 7.5 5.8"/>' }
  ];
  if (tabs.some(function (tab) { return tab.file === page; })) {
    document.body.setAttribute('data-miniapp-tab', page);
    var tabbar = document.createElement('nav');
    tabbar.className = 'miniapp-tabbar';
    tabbar.setAttribute('aria-label', '小程序主导航');
    tabbar.innerHTML = tabs.map(function (tab) {
      return '<a href="' + tab.file + '"' + (tab.file === page ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + tab.icon + '</svg><span>' + tab.label + '</span></a>';
    }).join('');
    document.body.appendChild(tabbar);
  }

  document.querySelectorAll('main > .statusbar, main > .top > .statusbar').forEach(function (legacyBar) { legacyBar.remove(); });

  var account = document.querySelector('[data-h5-account-shell], #h5Account');
  if (account) {
    account.className = 'h5-overlay';
    account.id = 'h5Account';
    account.setAttribute('data-h5-account-shell', '');
    account.setAttribute('aria-hidden', 'true');
    account.innerHTML = '<aside class="h5-account-drawer" role="dialog" aria-modal="true" aria-label="我的账户"><div class="h5-account-drawer-head"><button style="margin-left:auto" type="button" data-h5-close aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><nav class="h5-account-nav" aria-label="账户导航"><a href="my-home.html"><span>我的</span></a><a href="orders.html"><span>我的订单</span></a><a href="shipping-address.html"><span>我的地址</span></a><a href="favorites.html"><span>我的收藏</span></a><a href="settings.html"><span>设置</span></a><a href="customer-service.html"><span>联系客服</span></a></nav><div class="h5-account-drawer-foot"><button type="button" class="h5-signout">登出</button></div></aside>';
  }

  document.querySelectorAll('[data-site-footer]').forEach(function (footer) {
    footer.className = 'euhory-site-footer' + (footer.hasAttribute('data-footer-space') ? ' has-bottom-space' : '');
    footer.innerHTML = '<div class="euhory-footer-links"><section class="euhory-footer-disclosure open"><button type="button" aria-expanded="true"><span>服务</span><b>−</b></button><div><a href="customer-service.html" data-customer-service="whatsapp">联系客服</a></div></section><section class="euhory-footer-disclosure"><button type="button" aria-expanded="false"><span>法律信息</span><b>+</b></button><div><a href="agreements.html?type=privacy">隐私政策</a></div></section><a class="euhory-footer-direct" href="about-us.html"><span>关于我们</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a></div><section class="euhory-footer-brand"><img class="xw-brand-wordmark" src="../../assets/brand/wang-wordmark.svg" alt="湘旺槟榔"><a href="about-us.html">公司与备案信息</a><p>© 2026 湘旺槟榔 版权所有</p></section>';
  });

  function closeAccount() {
    account && account.classList.remove('open');
    document.body.style.overflow = '';
  }
  document.addEventListener('click', function (event) {
    var accountTrigger = event.target.closest('[data-h5-open="account"]');
    if (accountTrigger) {
      account && account.classList.add('open');
      document.body.style.overflow = 'hidden';

    }
    if (event.target.closest('[data-h5-close]')) closeAccount();
    if (event.target === account) closeAccount();
    var disclosure = event.target.closest('.euhory-footer-disclosure>button');
    if (disclosure) {
      var section = disclosure.parentElement;
      var open = section.classList.toggle('open');
      disclosure.setAttribute('aria-expanded', String(open));
      disclosure.querySelector('b').textContent = open ? '−' : '+';
    }
  });
  account && account.querySelector('.h5-signout').addEventListener('click', function () { closeAccount(); window.openWechatLogin(); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') { closeAccount(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

// 标题栏：页面在顶部时透明（露出顶部渐变），往下滑后变成白色背景
(function () {
  var root = document.documentElement, ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || root.scrollTop || 0;
    root.classList.toggle('xw-scrolled', y > 8);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  document.addEventListener('DOMContentLoaded', update);
  update();
})();
