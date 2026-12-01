// Run with Node and the existing Playwright installation on NODE_PATH.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
const server = http.createServer((req,res) => {
  const file = path.resolve(root, '.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if (!file.startsWith(root+path.sep)) {res.writeHead(403).end();return}
  fs.readFile(file,(error,data) => {if(error){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data)});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  try {
    const context=await browser.newContext({viewport:{width:1440,height:1000}});
    const page=await context.newPage(), errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const open=async file=>{await page.goto(base+'/pages/'+file);await page.waitForTimeout(180)};
    const capture=async name=>{if(process.env.CATEGORY_SCREENSHOTS){fs.mkdirSync(process.env.CATEGORY_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.CATEGORY_SCREENSHOTS,name+'.png'),fullPage:page.viewportSize().width>600})}};
    await open('admin-web/product-data.html');
    assert.equal(await page.locator('#catalogRows tr').count(),4);
    assert.equal(await page.getByRole('button',{name:'新增二级品类',exact:true}).count(),0);
    await page.evaluate(()=>localStorage.setItem('xiangwang-product-categories',JSON.stringify([
      {id:'mask',name:'口罩',sort:1,enabled:true},{id:'sticker',name:'香氛贴',sort:2,enabled:true},
      {id:'bag',name:'帆布包',sort:3,enabled:true},{id:'storage',name:'收纳袋',sort:4,enabled:true}
    ])));
    await page.reload();
    assert.match(await page.locator('#catalogRows').innerText(),/和成天下/);
    assert.doesNotMatch(await page.locator('#catalogRows').innerText(),/口罩|帆布包/);
    await page.locator('#addCategory').click();
    await page.locator('#modalName').fill('测试品类');
    await page.locator('#categoryForm button[type="submit"]').click();
    assert.equal(await page.locator('#catalogRows tr').count(),5);
    await page.reload();
    assert.equal(await page.locator('#catalogRows tr').count(),5);
    await page.locator('[data-edit="hecheng"]').click();
    await page.locator('#modalName').fill('和成天下新品');
    await page.locator('#categoryForm button[type="submit"]').click();
    await capture('category-admin');

    await open('admin-web/product-list.html');
    assert.equal(await page.locator('#productRows tr').count(),7);
    assert.equal(await page.locator('[data-multi="series"],[data-multi="color"]').count(),0);
    await page.locator('[data-multi="category"] button').click();
    await page.locator('[data-multi="category"] input[value="hecheng"]').check();
    await page.keyboard.press('Escape');
    await page.locator('#searchBtn').click();
    assert.equal(await page.locator('#productRows tr').count(),2);
    assert.match(await page.locator('#productRows').innerText(),/和成天下新品/);
    await page.locator('#resetBtn').click();
    assert.equal(await page.locator('#productRows tr').count(),7);
    await capture('product-list');

    await open('admin-web/product-form.html?mode=create');
    assert.equal(await page.locator('#seriesMulti,#colorValueField').count(),0);
    await page.locator('#categoryPicker button').click();
    await page.locator('#categoryPicker input[value="hecheng"]').check();
    assert.equal(await page.locator('#categoryInput').inputValue(),'hecheng');
    await page.locator('.add-value').click();
    await page.locator('#newValueName').fill('标准装');
    await page.locator('#confirmValue').click();
    assert.equal(await page.locator('#skuTable tbody tr').count(),1);
    await open('admin-web/product-form.html?mode=edit');
    assert.equal(await page.locator('#categoryInput').inputValue(),'kouweiwang');
    assert.equal(await page.locator('#skuTable tbody tr').count(),4);
    await capture('product-form');

    await open('admin-web/order-list.html');
    const orderCount=await page.locator('#orderRows > tr').count();
    await page.locator('#catalogPicker button').click();
    await page.locator('#catalogPicker input[value="hecheng"]').check();
    await page.keyboard.press('Escape');
    await page.locator('#searchBtn').click();
    const filtered=await page.locator('#orderRows > tr').count();
    assert.ok(filtered>0&&filtered<=orderCount);
    await open('admin-web/order-detail.html');

    await open('admin-web/product-stats.html');
    assert.equal(await page.locator('#primaryCategory').count(),0);
    await page.locator('#category').selectOption('hecheng');
    assert.equal(await page.locator('#productRows tr').count(),1);
    await page.locator('#skuTab').click();
    assert.equal(await page.locator('#productRows tr').count(),2);
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#exportCsv').click();
    const csv=fs.readFileSync(await (await downloadPromise).path(),'utf8');
    assert.match(csv,/商品品类/);assert.doesNotMatch(csv,/一级品类|二级品类/);

    await page.setViewportSize({width:390,height:844});
    await open('xiangwang-miniapp/purchase.html');
    assert.equal(await page.locator('#products .product').count(),8);
    assert.equal(await page.locator('#filterTrigger,#filterSheet,dialog').count(),0);
    assert.equal(await page.locator('.page-header a[href="cart.html"]').count(),0);
    assert.equal(await page.locator('.miniapp-tabbar').count(),1);
    assert.equal(await page.locator('.miniapp-tabbar svg').count(),4);
    assert.deepEqual(await page.locator('.miniapp-tabbar a').allTextContents(),['首页','商品分类','购物车','我的']);
    assert.doesNotMatch(await page.locator('#categoryRail,#products').allTextContents().then(parts=>parts.join('')),/口罩|帆布包|香氛贴|收纳袋/);
    assert.equal(await page.locator('#products img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)),true);
    const railBox=await page.locator('#categoryRail').boundingBox(),panelBox=await page.locator('#productPanel').boundingBox();
    assert.ok(railBox.x+railBox.width<=panelBox.x);
    const categoryBoxes=await page.locator('#categoryRail button').evaluateAll(buttons=>buttons.map(button=>({x:button.offsetLeft,y:button.offsetTop})));
    assert.ok(categoryBoxes.every((box,index)=>index===0||box.x===categoryBoxes[0].x&&box.y>categoryBoxes[index-1].y));
    await page.locator('#productPanel').evaluate(panel=>panel.scrollTop=panel.scrollHeight);
    assert.equal((await page.locator('#categoryRail').boundingBox()).y,railBox.y);
    await page.locator('[data-category="hecheng"]').click();
    assert.equal(await page.locator('#products .product').count(),2);
    assert.equal(await page.locator('#categoryTitle').innerText(),'和成天下新品');
    assert.equal(await page.locator('#productPanel').evaluate(panel=>panel.scrollTop),0);
    await page.locator('[data-category="kouweiwang"]').click();
    assert.equal(await page.locator('#products .product').count(),2);
    assert.equal(await page.locator('#products .product').first().getAttribute('data-product'),'xw-kouweiwang-classic');
    await page.locator('[data-product="xw-kouweiwang-classic"]').click();
    assert.equal(await page.locator('#skuSheet').isVisible(),true);
    assert.equal(await page.locator('#skuName').innerText(),'口味王槟榔 · 经典装');
    await page.locator('#skuSheet #confirm').click();
    const cartItem=await page.evaluate(()=>JSON.parse(localStorage.getItem('xiangwang-cart-items')).find(item=>item.id==='xw-kouweiwang-classic'));
    assert.equal(cartItem.qty,1);assert.equal(cartItem.price,20);
    await page.locator('.miniapp-tabbar a[href="cart.html"]').click();
    await page.waitForTimeout(500);
    assert.match(await page.locator('#cartList').innerText(),/口味王槟榔 · 经典装/);
    await open('xiangwang-miniapp/purchase.html');
    await page.locator('[data-category=""]').click();
    assert.equal(await page.locator('#products .product').count(),8);
    await capture('category-mobile');
    await page.setViewportSize({width:320,height:640});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await page.locator('#productPanel').evaluate(panel=>panel.scrollWidth<=panel.clientWidth),true);
    await capture('category-mobile-small');
    await page.setViewportSize({width:390,height:844});
    await page.locator('#productSearch').fill('不存在');
    assert.equal(await page.locator('#empty').isVisible(),true);
    await page.locator('#emptyReset').click();
    assert.equal(await page.locator('#products .product').count(),8);
    await page.locator('[data-category^="category-"]').click();
    assert.equal(await page.locator('#empty').isVisible(),true);
    await open('xiangwang-miniapp/purchase.html?view=filters');
    assert.equal(await page.locator('dialog').count(),0);
    assert.equal(await page.locator('#products .product').count(),8);
    for(const view of ['category','search-results','search-empty']){
      await open('xiangwang-miniapp/purchase.html?view='+view);
      assert.equal(await page.locator('#empty').isVisible(),view==='search-empty');
    }
    await page.setViewportSize({width:1440,height:1000});
    await open('admin-web/product-data.html');
    await page.locator('[data-delete="hecheng"]').click();
    assert.match(await page.locator('#toast').innerText(),/该品类下有商品/);
    page.once('dialog',dialog=>dialog.accept());
    await page.locator('[data-delete^="category-"]').click();
    assert.equal(await page.locator('#catalogRows tr').count(),4);
    await page.locator('[data-toggle="hecheng"]').click();
    await open('xiangwang-miniapp/purchase.html?category=hecheng');
    assert.equal(await page.locator('#products .product').count(),6);
    assert.equal(await page.locator('[data-category="hecheng"]').count(),0);
    let tabMarkup;
    for(const file of ['home.html','purchase.html','cart.html','my-home.html']){
      await page.setViewportSize({width:390,height:844});
      await open('xiangwang-miniapp/'+file);
      const nav=page.locator('.miniapp-tabbar');
      assert.equal(await nav.count(),1);
      const markup=await nav.evaluate(el=>{const copy=el.cloneNode(true);copy.querySelector('[aria-current]')?.removeAttribute('aria-current');return copy.innerHTML});
      if(tabMarkup)assert.equal(markup,tabMarkup);else tabMarkup=markup;
      assert.equal(await nav.locator('[aria-current="page"]').getAttribute('href'),file);
      assert.equal(Math.round((await nav.boundingBox()).height),60);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: category CRUD, shared labels, product/order/stat filters, CSV, SKU editing, vertical mobile categories, independent scrolling, search/empty states, small-screen layout and disabled categories.');
    await context.close();
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>server.close());
