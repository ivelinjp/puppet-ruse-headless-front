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
    const checkout = 'https://www.entase.com/book?eid=event-1';
    const event = {
      id: 17, title: { rendered: 'Спектакъл с два часа' }, acf: {
        event_date: '20991129', event_time: '11:00', event_extra_time: '12:30',
        is_box_office_only: false, is_sold_out: false, entase_status: '1',
        entase_event_id: 'event-1', ticket_link: checkout,
      },
    };
    const cancelled = {
      ...event, id: 18, title: { rendered: 'Отменено представление' },
      acf: { ...event.acf, event_time: '18:00', event_extra_time: '', entase_status: '4' },
    };
    let releaseProgramme;
    const programmeGate = new Promise(resolve => { releaseProgramme = resolve; });
    await page.route('https://staging1.ijpweb.eu/**', async route => {
      const pathname = new URL(route.request().url()).pathname;
      const rows = {
        '/wp-json/wp/v2/programa': [event, cancelled],
        '/wp-json/wp/v2/programa/17': event,
        '/wp-json/wp/v2/spektakli/21': { id:21,title:{rendered:'Спектакъл'}, acf:{related_programa:[17,18]} },
      };
      if (!(pathname in rows)) return route.abort();
      if (pathname === '/wp-json/wp/v2/programa') await programmeGate;
      return route.fulfill({ json: rows[pathname], headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    const home = await page.goto(origin + mount, {waitUntil:'load'});
    assert.equal(home.status(),200);
    const skeleton = page.locator('[data-program] .kt-loading-image').first();
    await skeleton.waitFor();
    assert.equal(await skeleton.evaluate(node => getComputedStyle(node).animationName),'none');
    releaseProgramme();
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
    const cards = page.locator('.kt-event-card');
    await cards.nth(2).waitFor();
    assert.equal(await cards.count(),3);
    assert.match(await cards.nth(0).innerText(), /11:00/);
    assert.equal(await cards.nth(0).getByRole('link',{name:'Купи билет'}).getAttribute('href'), checkout);
    assert.match(await cards.nth(1).innerText(), /12:30[\s\S]*Проверете на каса/);
    assert.match(await cards.nth(2).innerText(), /Отменено/);
    assert.equal(await page.getByRole('link',{name:'Купи билет'}).count(),1);
    await page.goto(origin + mount + 'спектакли/детайли/?id=21');
    const slots = page.locator('.kt-date-slot');
    await slots.nth(2).waitFor();
    assert.equal(await page.getByRole('link',{name:'Купи билет'}).count(),1);
    assert.match(await slots.nth(1).innerText(), /12:30[\s\S]*Проверете на каса/);
    await page.goto(origin + mount + 'програма/представление/?id=17');
    await slots.nth(1).waitFor();
    assert.equal(await page.getByRole('link',{name:'Купи билет'}).count(),1);
    await page.context().setOffline(true);
    const offline = await page.goto(origin+programme);
    assert.equal(offline.status(),503);
    await page.getByRole('heading',{name:'Няма връзка'}).waitFor();
    assert.equal(await page.getByRole('link',{name:'Опитайте отново'}).getAttribute('href'),mount);
    assert.equal(await page.getByText('Купи билет').count(),0);
    await page.context().setOffline(false);
    assert.equal((await page.goto(origin+programme)).status(),200);
    console.log('Chromium 320/390/1280 px: worker, routes, Akrobat, drawer focus, themes, independent ticket slots, and offline fallback passed.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { server.close(); console.error(error.message); process.exitCode=1; });
