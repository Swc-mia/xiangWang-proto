const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

(async () => {
  const root = path.resolve(__dirname, '..');
  const server = http.createServer((req, res) => {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404).end(); return; }
      res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'})[path.extname(file)] || 'application/octet-stream');
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({channel:'chrome', headless:true});
    const page = await browser.newPage({viewport:{width:390,height:844}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = 'http://127.0.0.1:' + server.address().port + '/pages/xiangwang-miniapp/';
    const open = file => page.goto(base + file);
    const screenshot = async name => {
      if (process.env.CHECK_SCREENSHOTS) {
        fs.mkdirSync(process.env.CHECK_SCREENSHOTS, {recursive:true});
        await page.screenshot({path:path.join(process.env.CHECK_SCREENSHOTS, name + '.png'),fullPage:true});
      }
    };
    await open('my-home.html');
    assert.equal(await page.locator('.personal-functions > a').count(),5);
    for (const width of [390,320]) {
      await page.setViewportSize({width,height:844});
      const boxes = await page.locator('.personal-functions > a').evaluateAll(nodes => nodes.map(node => ({x:node.offsetLeft,y:node.offsetTop})));
      assert.equal(boxes[0].y,boxes[2].y);
      assert(boxes[0].x < boxes[1].x && boxes[1].x < boxes[2].x);
      assert(boxes[3].y > boxes[2].y);
      assert(!await page.getByText('查看和编辑个人资料').count());
    }
    await page.setViewportSize({width:390,height:844});
    await screenshot('my-home');
    await page.locator('.personal-functions a[href="settings.html"]').click();
    assert.deepEqual(await page.locator('.personal-body .personal-row > span:first-child').allTextContents(),['个人资料','手机号','用户协议','隐私政策','注销账号']);
    assert.equal(await page.locator('.personal-section-label,#editPhone').count(),0);
    assert.equal(await page.locator('#settingPhone').evaluate(node => node.parentElement.tagName),'DIV');
    await screenshot('settings');
    await page.locator('#profileEntry').click();
    await page.waitForURL('**/profile.html');
    await page.locator('#editNickname').click();
    await page.locator('#nicknameInput').fill(' ');
    await page.locator('#nicknameForm button[type="submit"]').click();
    assert(await page.locator('#nicknameError').innerText());
    await page.locator('#nicknameInput').fill('测试用户');
    await page.locator('#nicknameForm button[type="submit"]').click();
    assert.equal(await page.locator('#settingNickname').innerText(),'测试用户');
    await page.reload();
    assert.equal(await page.locator('#settingNickname').innerText(),'测试用户');
    await screenshot('profile');
    await open('my-home.html');
    assert.equal(await page.locator('#profileNickname').innerText(),'测试用户');
    await open('favorites.html');
    assert(!await page.getByText('喜欢的商品就会出现在这里。',{exact:false}).count());
    await open('cart.html');
    await page.waitForFunction(() => typeof window.addRecommendedCartItem === 'function');
    assert.equal(await page.locator('.cart-recommendations [data-product]').count(),4);
    assert.equal(await page.locator('video,[class*="drama"],.checkout-hint').count(),0);
    await page.locator('[data-product="xw-classic"]').click();
    await page.locator('#skuSheet #confirm').click();
    assert.equal(await page.locator('[data-check="xw-classic"]').count(),1);
    await page.locator('[data-product="xw-classic"]').click();
    await page.locator('#skuSheet #confirm').click();
    assert.equal(await page.evaluate(() => cart['xw-classic']),2);
    await page.reload();
    await page.waitForFunction(() => typeof window.addRecommendedCartItem === 'function');
    assert.equal(await page.evaluate(() => cart['xw-classic']),2);
    await screenshot('cart');
    assert.equal(await page.evaluate(() => window.addRecommendedCartItem({...PRODUCTS['xw-classic'],qty:99})),false);
    await page.evaluate(() => { cart={}; selected.clear(); render(); });
    assert(await page.locator('#empty').isVisible());
    assert(await page.locator('.cart-recommendations').isVisible());
    await page.locator('[data-product="xw-select"]').click();
    await page.locator('#skuSheet #confirm').click();
    assert.equal(await page.evaluate(() => cart['xw-select']),1);
    await open('orders.html');
    assert.equal(await page.locator('[class*="drama"],video').count(),0);
    await page.getByRole('button',{name:'待支付',exact:true}).click();
    assert(await page.locator('#orderList .order-card:visible').count());
    await screenshot('orders');
    assert.deepEqual(errors,[]);
    console.log('PASS: three-column layout, settings, profile save, favorites, cart recommendations/add/persistence/limit/empty state, order filters; no page errors.');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode=1; });
