const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    const open = async name => {
      const [file,query=''] = name.split('?');
      await page.goto(pathToFileURL(path.resolve(__dirname,'../pages/xiangwang-miniapp',file)).href+(query?'?'+query:''));
      await page.waitForTimeout(350);
    };
    const capture = async name => {
      if (!process.env.CATEGORY_SCREENSHOTS) return;
      fs.mkdirSync(process.env.CATEGORY_SCREENSHOTS,{recursive:true});
      await page.screenshot({path:path.join(process.env.CATEGORY_SCREENSHOTS,name+'.png')});
    };
    await open('orders.html');
    const cards = await page.locator('.order-card').evaluateAll(cards=>cards.map(card=>({
      id:card.querySelector('.order-number').textContent.trim(),
      goods:[...card.querySelectorAll('.goods')].map(g=>({
        name:g.querySelector('b').textContent,
        spec:g.querySelector('.goods-spec').textContent,
        image:g.querySelector('.goods-img img').getAttribute('src'),
        price:g.querySelector('.goods-price strong').textContent,
        qty:g.querySelector('.goods-price span').textContent
      }))
    })));
    assert.equal(cards.length,7);
    assert.ok(cards.every(card=>card.goods.every(item=>item.name.includes('槟榔'))));
    await capture('areca-orders');
    for (let index=0;index<cards.length;index++) {
      if(index) await open('orders.html');
      await page.locator('.order-card').nth(index).locator('.goods').first().click();
      await page.waitForURL(/order-detail\.html/);
      await page.waitForTimeout(500);
      const goods = await page.locator('#items .item').evaluateAll(items=>items.map(item=>({
        name:item.querySelector('.item-name').textContent,
        spec:item.querySelector('.spec').textContent,
        image:item.querySelector('.thumb img').getAttribute('src'),
        price:item.querySelector('.item-bottom b').textContent,
        qty:item.querySelector('.item-bottom span').textContent
      })));
      assert.deepEqual(goods,cards[index].goods,cards[index].id);
      assert.ok(await page.locator('#items img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)));
      if(index===3)await capture('areca-order-detail');
    }
    await open('cart.html');
    assert.doesNotMatch(await page.locator('#cartList').innerText(),/口罩|勋章|帆布包|成人款|墨黑/);
    assert.ok(await page.locator('#cartList .item-copy>b').evaluateAll(nodes=>nodes.every(node=>node.textContent.includes('槟榔'))));
    assert.ok(await page.locator('#cartList img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)));
    const total = Number((await page.locator('#total').innerText()).replace('¥',''));
    await page.locator('[data-step="m1"][data-d="1"]').click();
    assert.equal(Number((await page.locator('#total').innerText()).replace('¥','')),total+29);
    await capture('areca-cart');
    await page.evaluate(()=>localStorage.setItem('xiangwang-miniapp-cart-m1',JSON.stringify({id:'m1',name:'共创黑白口罩',spec:'成人款',size:'M',color:'墨黑',price:29,qty:2})));
    await open('cart.html');
    assert.match(await page.locator('#cartList').innerText(),/和成天下槟榔/);
    assert.doesNotMatch(await page.locator('#cartList').innerText(),/口罩|成人款|墨黑/);
    await page.evaluate(()=>localStorage.setItem('ai-lab-current-order',JSON.stringify({id:'saved-order',status:'paid',items:[{id:'m1',name:'共创黑白口罩',spec:'成人款 / M / 墨黑',price:29,qty:2}],total:58})));
    await open('order-detail.html?order=saved-order');
    assert.match(await page.locator('#items').innerText(),/和成天下槟榔/);
    assert.doesNotMatch(await page.locator('#items').innerText(),/口罩|成人款|墨黑/);
    assert.equal(await page.locator('#amount').innerText(),'¥58');
    assert.deepEqual(errors,[]);
    console.log('PASS: all seven orders match their detail pages, areca images/specs, cart quantities and totals, legacy order/cart cache.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
