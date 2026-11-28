const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const types = {'.html':'text/html; charset=UTF-8','.js':'text/javascript; charset=UTF-8','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const mount = '/app-next/';
const dist = path.resolve('dist');
const server = createServer(async (req,res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(dist, pathname.slice(mount.length), pathname.endsWith('/') ? 'index.html' : '');
  if (!pathname.startsWith(mount) || !file.startsWith(dist + path.sep)) { res.writeHead(404).end(); return; }
  try {
    const content = await readFile(file);
    res.writeHead(200, {'Content-Type':types[path.extname(file)],'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}).end(content);
  } catch { res.writeHead(404).end(); }
});
(async () => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ executablePath:process.env.CHROME_EXECUTABLE,args:['--no-sandbox','--no-zygote','--single-process'] });
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    await page.route('https://staging1.ijpweb.eu/**', route => route.abort());
    const home = await page.goto(origin + mount, {waitUntil:'load'});
    assert.equal(home.status(),200);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
    assert.equal(scope,origin+mount);
    const programme = await page.locator('header a[href="/app-next/програма/"]').first().getAttribute('href');
    const online = await page.goto(origin+programme);
    assert.equal(online.status(),200);
    assert.equal(await page.locator('header a[aria-current="page"]').getAttribute('href'),programme);
    for (const width of [320, 390]) {
      await page.setViewportSize({width,height:844});
      await page.locator('.kt-mobile-nav').waitFor();
      assert.equal(await page.locator('.kt-mobile-nav [aria-current="page"]').getAttribute('href'), programme);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    const fonts = await page.evaluate(async () => {
      const loaded = await Promise.all([400, 800].map(weight => document.fonts.load(`${weight} 18px Akrobat`, 'Куклен театър – Русе')));
      return loaded.map(faces => faces.some(face => face.status === 'loaded'));
    });
    assert.deepEqual(fonts,[true,true]);
    const toggle = page.getByRole('button',{name:'Меню'});
    await toggle.focus();
    await page.keyboard.press('Enter');
    const drawer = page.getByRole('dialog',{name:'Навигация'});
    const close = drawer.getByRole('button',{name:'Затвори менюто'});
    assert.ok(await close.evaluate(node => document.activeElement === node));
    const mobileTheme = drawer.getByLabel('Тема на сайта');
    await page.keyboard.press('Shift+Tab');
    assert.ok(await mobileTheme.evaluate(node => document.activeElement === node));
    assert.ok(await page.locator('main').evaluate(node => node.inert));
    await mobileTheme.selectOption('dark');
    await page.keyboard.press('Escape');
    assert.ok(await toggle.evaluate(node => document.activeElement === node));
    assert.equal(await page.locator('main').evaluate(node => node.inert),false);
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    assert.ok(await page.locator('.kt-brand-dark').isVisible());
    assert.equal(await page.locator('.kt-brand-light').isVisible(),false);
    await page.setViewportSize({width:1280,height:844});
    assert.equal(await page.locator('.kt-mobile-nav').isVisible(),false);
    assert.equal(await page.locator('#site-theme').inputValue(),'dark');
    await page.locator('#site-theme').selectOption('light');
    assert.ok(await page.locator('.kt-brand-light').isVisible());
    await page.context().setOffline(true);
    const offline = await page.goto(origin+programme);
    assert.equal(offline.status(),503);
    await page.getByRole('heading',{name:'Няма връзка'}).waitFor();
    assert.equal(await page.getByRole('link',{name:'Опитайте отново'}).getAttribute('href'),mount);
    assert.equal(await page.getByText('Купи билет').count(),0);
    await page.context().setOffline(false);
    assert.equal((await page.goto(origin+programme)).status(),200);
    console.log('Chromium 320/390/1280 px: worker, routes, Akrobat, drawer focus, themes, and offline fallback passed.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { server.close(); console.error(error.message); process.exitCode=1; });
