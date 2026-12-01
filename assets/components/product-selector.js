(() => {
  // 从原商品详情页提取；首页与详情页共用同一份弹窗结构。
  const template = "<section class=\"sheet product-selector-sheet\" id=\"skuSheet\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"skuSheetTitle\"><div class=\"sheet-head\"><span class=\"sheet-title\" id=\"skuSheetTitle\">选择商品</span><button class=\"sheet-close\" type=\"button\" aria-label=\"关闭选购\" data-close=\"\"><svg class=\"app-icon icon-close\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"m7 7 10 10M17 7 7 17\"></path></svg></button></div><div class=\"sku-top\"><div class=\"sku-visual\"><div class=\"sku-media\"><div class=\"art mask\" id=\"skuArt\"></div></div></div><div class=\"sku-copy\"><h2 id=\"skuName\">湘旺槟榔 共创黑白口罩</h2><div><span class=\"sku-price\" id=\"skuPrice\">¥29</span><span class=\"sku-original\" id=\"skuOriginal\">¥39</span></div><div class=\"stepper\"><button id=\"minus\"><svg class=\"app-icon icon-minus\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path></svg></button><span id=\"quantity\">1</span><button id=\"plus\"><svg class=\"app-icon icon-plus\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"></path></svg></button></div><span class=\"inventory-text sheet-inventory-text\">库存紧张</span></div></div><div class=\"inline-purchase-options\" id=\"inlinePurchaseOptions\">\r\n  <div class=\"inline-option-group\">\r\n    <div class=\"inline-option-label\">规格</div>\r\n    <div class=\"inline-spec-grid\" role=\"radiogroup\" aria-label=\"选择规格\">\r\n      <button class=\"inline-spec-card on\" type=\"button\" data-inline-spec=\"成人款\" aria-pressed=\"true\"><span class=\"inline-spec-copy\"><b>成人款</b></span></button>\r\n      <button class=\"inline-spec-card\" type=\"button\" data-inline-spec=\"儿童款\" aria-pressed=\"false\"><span class=\"inline-spec-copy\"><b>儿童款</b></span></button>\r\n    </div>\r\n  </div>\r\n  <div class=\"inline-option-group\">\r\n    <div class=\"inline-option-label\">尺寸</div>\r\n    <div class=\"inline-size-list\" role=\"radiogroup\" aria-label=\"选择尺寸\">\r\n      <button class=\"inline-size\" type=\"button\" data-inline-size=\"S\" aria-pressed=\"false\">S</button>\r\n      <button class=\"inline-size on\" type=\"button\" data-inline-size=\"M\" aria-pressed=\"true\">M</button>\r\n      <button class=\"inline-size\" type=\"button\" data-inline-size=\"XL\" aria-pressed=\"false\">XL</button>\r\n    </div>\r\n  </div>\r\n  <div class=\"inline-option-group\">\r\n    <div class=\"inline-option-label\">颜色</div>\r\n    <div class=\"inline-color-list\" role=\"radiogroup\" aria-label=\"选择颜色\">\r\n      <button class=\"inline-color on\" type=\"button\" data-inline-color=\"黑色\" aria-label=\"黑色\" title=\"黑色\" aria-pressed=\"true\" style=\"--swatch:#1F1D1B\"></button>\r\n      <button class=\"inline-color\" type=\"button\" data-inline-color=\"灰色\" aria-label=\"灰色\" title=\"灰色\" aria-pressed=\"false\" style=\"--swatch:#CCCCCC\"></button>\r\n      <button class=\"inline-color\" type=\"button\" data-inline-color=\"灰绿色\" aria-label=\"灰绿色\" title=\"灰绿色\" aria-pressed=\"false\" style=\"--swatch:#8A8683\"></button>\r\n      <button class=\"inline-color\" type=\"button\" data-inline-color=\"米白色\" aria-label=\"米白色\" title=\"米白色\" aria-pressed=\"false\" style=\"--swatch:#eeeae1\"></button>\r\n    </div>\r\n  </div>\r\n  <div class=\"inline-quantity-row\">\r\n    <div class=\"inline-quantity-heading\"><div class=\"inline-option-label\">数量</div><span class=\"inline-stock\" hidden></span></div>\r\n    <div class=\"inline-quantity-controls\"><div class=\"inline-stepper\" aria-label=\"选择数量\"><button type=\"button\" data-inline-qty=\"-1\" aria-label=\"减少数量\">−</button><span id=\"inlineQty\">1</span><button type=\"button\" data-inline-qty=\"1\" aria-label=\"增加数量\">＋</button></div></div>\r\n  </div>\r\n</div><div class=\"label\">规格</div><div class=\"specs\" id=\"specs\"><button class=\"spec on\" data-spec=\"成人款\">成人款</button><button class=\"spec \" data-spec=\"儿童款\">儿童款</button></div><div class=\"sku-actions\"><button class=\"confirm\" id=\"confirm\">加入购物车</button><button class=\"confirm\" id=\"buyNow\" type=\"button\">立即购买</button></div></section>";
  function mount(anchor) {
    let sheet = document.getElementById('skuSheet');
    if (sheet) return sheet;
    if (!document.getElementById('shade')) {
      const shade = document.createElement('div');
      shade.id = 'shade'; shade.className = 'shade product-selector-shade';
      document.body.appendChild(shade);
    }
    if (anchor) anchor.insertAdjacentHTML('beforebegin', template);
    else document.body.insertAdjacentHTML('beforeend', template);
    return document.getElementById('skuSheet');
  }
  function bindOptions(root, onChange = () => {}) {
    ['spec', 'size', 'color'].forEach(group => {
      root.querySelectorAll('[data-inline-' + group + ']').forEach(button => {
        button.onclick = () => {
          root.querySelectorAll('[data-inline-' + group + ']').forEach(option => {
            option.classList.toggle('on', option === button);
            option.setAttribute('aria-pressed', String(option === button));
          });
          onChange();
        };
      });
    });
    root.querySelectorAll('[data-inline-qty]').forEach(button => {
      button.onclick = () => {
        const output = root.querySelector('#inlineQty');
        const maximum = Number(root.dataset.maxQty) || 99;
        output.textContent = String(Math.max(1, Math.min(maximum, Number(output.textContent || 1) + Number(button.dataset.inlineQty))));
        onChange();
      };
    });
  }
  function selection(root) {
    const chosen = group => {
      const button = root.querySelector('[data-inline-' + group + '].on');
      return button && !button.closest('.inline-option-group').hidden ? button.dataset['inline' + group[0].toUpperCase() + group.slice(1)] : '';
    };
    return {spec:chosen('spec'), size:chosen('size'), color:chosen('color'), qty:Math.max(1, Number(root.querySelector('#inlineQty').textContent) || 1)};
  }
  function open(product, onConfirm, options = {}) {
    const sheet = mount();
    const root = sheet.querySelector('#inlinePurchaseOptions');
    const shade = document.getElementById('shade');
    const trigger = document.activeElement;
    const oldOverflow = document.documentElement.style.overflow;
    const specs = SkuPricing.skus(product);
    const list = root.querySelector('.inline-spec-grid');
    list.replaceChildren();
    const selectedIndex = Math.max(0, specs.findIndex(sku => sku.enabled && sku.stock > 0));
    specs.forEach((spec, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'inline-spec-card' + (index === selectedIndex ? ' on' : '');
      button.dataset.inlineSpec = spec.spec; button.dataset.skuCode = spec.code; button.textContent = spec.spec;
      button.disabled = !spec.enabled || spec.stock <= 0;
      button.setAttribute('aria-pressed', String(index === selectedIndex));
      list.appendChild(button);
    });
    root.querySelector('.inline-size-list').closest('.inline-option-group').hidden = true;
    root.querySelector('.inline-color-list').closest('.inline-option-group').hidden = true;
    root.querySelector('#inlineQty').textContent = '1';
    sheet.querySelector('#skuName').textContent = product.name;
    sheet.querySelector('#skuOriginal').hidden = true;
    sheet.querySelector('.sku-media').style.backgroundImage = 'url("../../assets/brand/' + product.image + '")';
    sheet.querySelector('.sku-media').style.backgroundSize = 'contain';
    sheet.querySelector('#skuArt').hidden = true;
    let priceRules = sheet.querySelector('.sku-price-rules');
    if (!priceRules) { priceRules = document.createElement('div'); priceRules.className='sku-price-rules'; sheet.querySelector('.sku-copy').appendChild(priceRules); }
    let tierHint = sheet.querySelector('.sku-tier-hint');
    if (!tierHint) { tierHint = document.createElement('div'); tierHint.className='sku-tier-hint'; root.appendChild(tierHint); }
    let subtotal = sheet.querySelector('.sku-subtotal');
    if (!subtotal) { subtotal = document.createElement('div'); subtotal.className='sku-subtotal'; root.appendChild(subtotal); }
    function currentItem(){const selected = root.querySelector('[data-sku-code].on');return {...product,skuCode:selected?.dataset.skuCode,spec:selected?.dataset.inlineSpec};}
    function refreshPrice(){
      const item=currentItem(),sku=SkuPricing.resolve(item),limit=Math.max(1,Math.min(sku.stock,sku.limit||99));
      root.dataset.maxQty=String(limit);
      const output=root.querySelector('#inlineQty');output.textContent=String(Math.min(Number(output.textContent)||1,limit));
      // 加入购物车时，同一 SKU 与购物车已有数量合并计算阶梯价；立即购买只算本次数量
      const qty=Number(output.textContent);
      let inCart=0;
      if(options.action!=='buy'){try{inCart=SkuPricing.readCart().find(cartItem=>cartItem.skuKey===SkuPricing.identity(item))?.qty||0}catch(_){inCart=0}}
      const quote=SkuPricing.quote(item,qty+inCart),next=SkuPricing.nextTier(item,qty+inCart);
      sheet.querySelector('#skuPrice').textContent=SkuPricing.money(quote.unitPrice);
      priceRules.replaceChildren();
      if(quote.priceTiers.length)[{minQty:1,price:quote.basePrice},...quote.priceTiers].forEach(rule=>{const line=document.createElement('div');line.className=rule.minQty===quote.minQty?'active':'';line.textContent=(rule.minQty===1?'1 包':'满 '+rule.minQty+' 包')+' '+SkuPricing.money(rule.price)+'/包';priceRules.appendChild(line)});
      tierHint.hidden=!next&&!inCart;
      tierHint.textContent=(inCart?'购物车已有 '+inCart+' 包，合并按 '+(qty+inCart)+' 包计价。':'')+(next?next.text:'');
      subtotal.textContent='合计 '+SkuPricing.money(quote.unitPrice*qty);
      sheet.querySelector('#confirm').disabled=sheet.querySelector('#buyNow').disabled=!quote.available||product.availability==='off'||product.availability==='sold';
    }
    bindOptions(root,refreshPrice);
    function close() {
      sheet.classList.remove('open'); shade.classList.remove('open');
      document.documentElement.style.overflow = oldOverflow;
      document.removeEventListener('keydown', keydown);
      trigger?.focus({preventScroll:true});
    }
    function keydown(event) {
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        const buttons = [...sheet.querySelectorAll('button:not(:disabled)')].filter(button => button.getClientRects().length);
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    sheet.querySelector('[data-close]').onclick = close;
    shade.onclick = close;
    const confirm = sheet.querySelector('#confirm');
    confirm.textContent = options.action==='buy'?'立即购买':'加入购物车';
    confirm.onclick = () => { if (onConfirm(SkuPricing.priced(currentItem(), selection(root).qty)) !== false) close(); };
    // 没指定动作时（首页、商品分类、购物车推荐、商品详情）显示两个按钮：加入购物车 + 立即购买；传 action 时只显示一个
    const buyNow = sheet.querySelector('#buyNow');
    buyNow.hidden = !!options.action;
    confirm.classList.toggle('is-secondary', !options.action);
    // 立即购买：只买当前选的商品和数量（不合并购物车），直接进确认订单
    buyNow.onclick = () => {
      try { localStorage.setItem('ai-lab-checkout-items', JSON.stringify(SkuPricing.priceCart([SkuPricing.priced(currentItem(), selection(root).qty)]))); location.href = 'confirm-order.html?source=detail'; }
      catch (error) { const toast = document.getElementById('toast'); if (toast) { toast.textContent = error.message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 1600); } }
    };
    refreshPrice();
    document.documentElement.style.overflow = 'hidden';
    shade.classList.add('open'); sheet.classList.add('open');
    document.addEventListener('keydown', keydown);
    sheet.querySelector('[data-close]').focus({preventScroll:true});
  }
  window.ProductSelector = {mount, bindOptions, selection, open};
})();
