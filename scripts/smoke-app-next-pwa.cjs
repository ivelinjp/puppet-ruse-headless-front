const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const types = {'.html':'text/html; charset=UTF-8','.js':'text/javascript; charset=UTF-8','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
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
    await page.context().setOffline(true);
    const offline = await page.goto(origin+programme);
    assert.equal(offline.status(),503);
    await page.getByRole('heading',{name:'Няма връзка'}).waitFor();
    assert.equal(await page.getByRole('link',{name:'Опитайте отново'}).getAttribute('href'),mount);
    assert.equal(await page.getByText('Купи билет').count(),0);
    await page.context().setOffline(false);
    assert.equal((await page.goto(origin+programme)).status(),200);
    console.log('Chromium 390 px: worker scope, Cyrillic route, 503 offline fallback, and reconnection passed.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { server.close(); console.error(error.message); process.exitCode=1; });
