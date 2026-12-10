const Q = require('./qa_check.js');
const { chromium, fs, BASE, SHOT, QA, server, FAKE_PORT } = Q;

function lum(c) {
  var m = String(c).match(/[0-9.]+/g) || [0, 0, 0];
  var v = [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
  var o = [];
  for (var i = 0; i < 3; i++) { o.push(v[i] <= 0.03928 ? v[i] / 12.92 : Math.pow((v[i] + 0.055) / 1.055, 2.4)); }
  return 0.2126 * o[0] + 0.7152 * o[1] + 0.0722 * o[2];
}
function ratio(fg, bg) {
  var a = lum(fg), b = lum(bg);
  var hi = Math.max(a, b), lo = Math.min(a, b);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}
async function openDrawer(page) {
  await page.tap('.qagent-menu-btn');
  await page.waitForTimeout(320);
  return page.evaluate(function () { var r = document.querySelector('.qagent-root'); return !!(r && r.classList.contains('is-side-open')); });
}
async function isOpen(page) {
  return page.evaluate(function () { var r = document.querySelector('.qagent-root'); return !!(r && r.classList.contains('is-side-open')); });
}
async function swipeClose(ctx, page) {
  var cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 280, y: 420 }] });
  for (var i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 280 - 37 * i, y: 420 }] }); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(350);
}
async function store(name, data) {
  var p = QA + '/' + name;
  fs.writeFileSync(p, JSON.stringify(data));
}
async function load(name) {
  return JSON.parse(fs.readFileSync(QA + '/' + name, 'utf8'));
}
async function shot(page, name) {
  fs.mkdirSync(SHOT, { recursive: true });
  await page.screenshot({ path: SHOT + '/' + name });
}

async function main() {
  var detected = {};
  var orig = Q.baseUrl('get');
  fs.writeFileSync(QA + '/.orig_base_url', orig);
  var rlOrig = Number(Q.rl('get', 0));
  server.listen(FAKE_PORT, '127.0.0.1');
  var sid = Q.ensureSid();
  fs.appendFileSync(QA + '/.qa_sessions', sid + '\n');
  Q.baseUrl('set', 'http://127.0.0.1:' + FAKE_PORT + '/v1');
  var browser = null;
  try {
    browser = await chromium.launch({ headless: true });

    var dc = await browser.newContext({ viewport: { width: 1366, height: 641 } });
    await dc.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    var dp = await dc.newPage();
    await dp.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded' });
    await dp.waitForSelector('.qagent-root', { timeout: 30000 });
    await dp.waitForTimeout(1600);

    var d9 = await dp.evaluate(function () { var r = document.querySelector('.qagent-root'); var b = document.querySelector('.qagent-backdrop'); return !!(b && b.parentElement === r); });
    Q.add('D9', d9, d9);

    await dp.click('.qagent-deskbtn');
    await dp.waitForSelector('.qagent-goto.is-open');
    await dp.keyboard.press('Escape');
    await dp.waitForTimeout(200);
    var m1 = await dp.evaluate(function () { return !!document.querySelector('.qagent-goto.is-open'); });
    await dp.click('.qagent-deskbtn');
    await dp.waitForSelector('.qagent-goto.is-open');
    await dp.click('.qagent-goto', { position: { x: 5, y: 5 } });
    await dp.waitForTimeout(200);
    var m2 = await dp.evaluate(function () { return !!document.querySelector('.qagent-goto.is-open'); });
    await dp.click('.qagent-deskbtn');
    await dp.waitForSelector('.qagent-goto.is-open');
    await dp.fill('.qagent-goto-search', 'student');
    await dp.waitForTimeout(200);
    var m3 = await dp.evaluate(function () { var a = document.querySelectorAll('.qagent-goto-row'); var v = 0; for (var i = 0; i < a.length; i++) { if (a[i].offsetParent !== null) { v++; } } return v; });
    await dp.click('.qagent-goto-close');
    Q.add('D10', !m1 && !m2 && m3 > 0, 'esc=' + !m1 + ' outside=' + !m2 + ' filtered=' + m3);

    var b4 = await dp.evaluate(function () {
      var ids = ['.qagent-act', '.qagent-attach', '.qagent-search'];
      var out = {};
      for (var i = 0; i < ids.length; i++) { var e = document.querySelector(ids[i]); var r = e ? e.getBoundingClientRect() : null; out[ids[i]] = r ? Math.round(r.height) : null; }
      return out;
    });
    Q.add('B4', b4['.qagent-act'] >= 40 && b4['.qagent-attach'] >= 40 && b4['.qagent-search'] >= 40, JSON.stringify(b4));

    await dp.goto(BASE + '/desk', { waitUntil: 'domcontentloaded' });
    await dp.waitForTimeout(1200);
    await dp.keyboard.press('Alt+KeyQ');
    await dp.waitForSelector('.qagent-panel.qagent-panel-open .qagent-root', { timeout: 15000 });
    await dp.waitForTimeout(600);
    var pD = await dp.evaluate(function () { var r = document.querySelector('.qagent-panel .qagent-root'); var b = document.querySelector('.qagent-panel .qagent-backdrop'); return { root: !!r, bd: b ? getComputedStyle(b).display : 'none', parent: !!(r && b && b.parentElement === r) }; });
    Q.add('D9p', pD.root && pD.parent, JSON.stringify(pD));
    await dp.click('.qagent-panel .qagent-menu-btn');
    await dp.waitForTimeout(350);
    var p1 = await dp.evaluate(function () { var b = document.querySelector('.qagent-panel .qagent-backdrop'); return { open: !!document.querySelector('.qagent-panel .qagent-root.is-side-open'), bd: b ? getComputedStyle(b).display : 'none' }; });
    await dp.click('.qagent-panel .qagent-side-close');
    await dp.waitForTimeout(250);
    var p2 = await isOpen(dp);
    await dp.click('.qagent-panel .qagent-menu-btn'); await dp.waitForTimeout(300);
    await dp.keyboard.press('Escape'); await dp.waitForTimeout(250);
    var p3 = await isOpen(dp);
    Q.add('D4p', p1.open && p1.bd === 'block' && !p2, 'open=' + p1.open + ' bd=' + p1.bd + ' closed=' + !p2);
    Q.add('D5p', !p3, 'esc=' + !p3);
    await dp.keyboard.press('Alt+KeyQ');
    await dp.waitForTimeout(300);

    var pc = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await pc.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    var pp = await pc.newPage();
    await pp.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded' });
    await pp.waitForSelector('.qagent-root', { timeout: 30000 });
    await pp.waitForTimeout(1400);
    var o1 = await openDrawer(pp);
    var c1 = await pp.evaluate(function () { var s = document.querySelector('.qagent-side'); var r = s ? s.getBoundingClientRect() : null; return r ? Math.round(r.left) : null; });
    Q.add('D1', o1 && c1 === 0, 'open=' + o1 + ' left=' + c1);
    var bd1 = await pp.evaluate(function () { var b = document.querySelector('.qagent-backdrop'); return b ? getComputedStyle(b).display : 'none'; });
    Q.add('D2', bd1 === 'block', bd1);
    await pp.tap('.qagent-backdrop', { position: { x: 350, y: 400 } }); await pp.waitForTimeout(250);
    Q.add('D3', !(await isOpen(pp)), '');
    await openDrawer(pp); await pp.tap('.qagent-side-close'); await pp.waitForTimeout(250);
    Q.add('D4', !(await isOpen(pp)), '');
    await openDrawer(pp); await pp.keyboard.press('Escape'); await pp.waitForTimeout(250);
    Q.add('D5', !(await isOpen(pp)), '');
    await openDrawer(pp); await swipeClose(pc, pp);
    Q.add('D6', !(await isOpen(pp)), '');
    await openDrawer(pp); await pp.tap('.qagent-chat'); await pp.waitForTimeout(350);
    Q.add('D7', !(await isOpen(pp)), '');

    await pp.goto(BASE + '/desk', { waitUntil: 'domcontentloaded' });
    await pp.waitForTimeout(1100);
    await pp.keyboard.press('Alt+KeyQ');
    await pp.waitForSelector('.qagent-panel.qagent-panel-open .qagent-root', { timeout: 15000 });
    await pp.waitForTimeout(600);
    var q1 = await pp.evaluate(function () { var b = document.querySelector('.qagent-panel .qagent-backdrop'); return b ? getComputedStyle(b).display : 'none'; });
    await pp.tap('.qagent-panel .qagent-menu-btn'); await pp.waitForTimeout(300);
    var q2 = await pp.evaluate(function () { var b = document.querySelector('.qagent-panel .qagent-backdrop'); return { open: !!document.querySelector('.qagent-panel .qagent-root.is-side-open'), bd: b ? getComputedStyle(b).display : 'none' }; });
    await pp.tap('.qagent-panel .qagent-side-close'); await pp.waitForTimeout(250);
    var q3 = await isOpen(pp);
    await pp.tap('.qagent-panel .qagent-menu-btn'); await pp.waitForTimeout(300);
    await pp.keyboard.press('Escape'); await pp.waitForTimeout(250);
    var q4 = await isOpen(pp);
    await pp.tap('.qagent-panel .qagent-menu-btn'); await pp.waitForTimeout(300);
    await swipeClose(pc, pp);
    var q5 = await isOpen(pp);
    Q.add('D4pp', q2.open && q2.bd === 'block' && !q3, 'open=' + q2.open + ' bd=' + q2.bd + ' closed=' + !q3);
    Q.add('D5pp', !q4, 'esc=' + !q4);
    Q.add('D6pp', !q5, 'swipe=' + !q5);
    await pp.keyboard.press('Alt+KeyQ'); await pp.waitForTimeout(250);

    await pp.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded' });
    await pp.waitForSelector('.qagent-root', { timeout: 30000 });
    await pp.waitForTimeout(1200);
    await pp.tap('.qagent-deskbtn'); await pp.waitForTimeout(300);
    var m10o = await pp.evaluate(function () { return !!document.querySelector('.qagent-goto.is-open'); });
    await pp.fill('.qagent-goto-search', 'student'); await pp.waitForTimeout(250);
    var m10n = await pp.evaluate(function () { var a = document.querySelectorAll('.qagent-goto-row'); var v = 0; for (var i = 0; i < a.length; i++) { if (a[i].offsetParent !== null) { v++; } } return v; });
    await pp.keyboard.press('Escape'); await pp.waitForTimeout(250);
    var m10c = await pp.evaluate(function () { return !!document.querySelector('.qagent-goto.is-open'); });
    Q.add('D10p', m10o && m10n > 0 && !m10c, 'open=' + m10o + ' filtered=' + m10n + ' esc=' + !m10c);

    var tc = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await tc.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    var tp = await tc.newPage();
    await tp.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded' });
    await tp.waitForSelector('.qagent-root', { timeout: 30000 });
    await tp.waitForTimeout(1400);
    var t9 = await tp.evaluate(function () { var r = document.querySelector('.qagent-root'); var b = document.querySelector('.qagent-backdrop'); return !!(b && b.parentElement === r); });
    Q.add('D9t', t9, t9);
    var noScroll = await tp.evaluate(function () { return document.documentElement.scrollWidth <= window.innerWidth + 1; });
    var headFit = await tp.evaluate(function () { var h = document.querySelector('.qagent-head'); return h ? h.scrollWidth <= h.clientWidth + 1 : false; });
    Q.add('D7t', noScroll && headFit, 'noScroll=' + noScroll + ' headFit=' + headFit);
    await openDrawer(tp); await tp.tap('.qagent-chat'); await tp.waitForTimeout(350);
    Q.add('D7t2', !(await isOpen(tp)), '');
    await tp.tap('.qagent-deskbtn'); await tp.waitForTimeout(250);
    var t10o = await tp.evaluate(function () { return !!document.querySelector('.qagent-goto.is-open'); });
    await tp.fill('.qagent-goto-search', 'student'); await tp.waitForTimeout(250);
    var t10n = await tp.evaluate(function () { var a = document.querySelectorAll('.qagent-goto-row'); var v = 0; for (var i = 0; i < a.length; i++) { if (a[i].offsetParent !== null) { v++; } } return v; });
    await tp.keyboard.press('Escape'); await tp.waitForTimeout(250);
    var t10 = await tp.evaluate(function () { return !!document.querySelector('.qagent-goto.is-open'); });
    Q.add('D10t', t10o && t10n > 0 && !t10, 'open=' + t10o + ' filtered=' + t10n + ' esc=' + !t10);

    await dp.goto(BASE + '/desk/q-agent-settings', { waitUntil: 'domcontentloaded' });
    await dp.waitForFunction(function () { return !!(window.cur_frm && window.cur_frm.meta && (window.cur_frm.meta.__js || '').indexOf('qagentTestImage') > -1); }, null, { timeout: 30000 });
    await dp.waitForTimeout(800);
    var k1 = await dp.evaluate(function () { var a = document.querySelectorAll('button'); var n = 0; for (var i = 0; i < a.length; i++) { if ((a[i].textContent || '').trim() === 'Test image' && a[i].offsetParent !== null) { n++; } } return n; });
    Q.add('K1', k1 === 1, 'buttons=' + k1);
    await dp.getByRole('button', { name: 'Test image', exact: true }).first().click();
    await dp.waitForSelector('.qagent-settings-dialog .qagent-status-row', { timeout: 30000 });
    await dp.waitForFunction(function () { var e = document.querySelector('.qagent-settings-dialog .qagent-status-msg'); var r = document.querySelector('.qagent-settings-dialog .qagent-status-row'); return !!(e && r && (e.textContent || '').trim().length > 0 && r.className.indexOf('qagent-status-loading') < 0); }, null, { timeout: 30000 });
    var k2light = await dp.evaluate(function () { function effBg(el){var top=null,e=el;while(e){var c=getComputedStyle(e).backgroundColor;var m=c.match(/rgba?\(([^)]+)\)/);if(m){var p=m[1].split(',').map(Number);var a=p.length>3?p[3]:1;if(a>=0.99){var base='rgb('+p[0]+','+p[1]+','+p[2]+')';if(!top){top=base;}else{var t=top.match(/[0-9.]+/g).map(Number),b=base.match(/[0-9.]+/g).map(Number);top='rgb('+Math.round(t[0]*a+b[0]*(1-a))+','+Math.round(t[1]*a+b[1]*(1-a))+','+Math.round(t[2]*a+b[2]*(1-a))+')';}break;}}e=e.parentElement;}return top||'rgb(255,255,255)';} var m = document.querySelector('.qagent-settings-dialog .qagent-status-msg'); var r = document.querySelector('.qagent-settings-dialog .qagent-status-row'); var ms = getComputedStyle(m), rs = getComputedStyle(r); return { fg: ms.color, bg: effBg(r), raw: rs.backgroundColor, len: (m.textContent || '').length }; });
    await dp.evaluate(function () { if (frappe.ui.set_theme) { frappe.ui.set_theme('dark'); } });
    await dp.waitForTimeout(350);
    var k2dark = await dp.evaluate(function () { function effBg(el){var top=null,e=el;while(e){var c=getComputedStyle(e).backgroundColor;var m=c.match(/rgba?\(([^)]+)\)/);if(m){var p=m[1].split(',').map(Number);var a=p.length>3?p[3]:1;if(a>=0.99){var base='rgb('+p[0]+','+p[1]+','+p[2]+')';if(!top){top=base;}else{var t=top.match(/[0-9.]+/g).map(Number),b=base.match(/[0-9.]+/g).map(Number);top='rgb('+Math.round(t[0]*a+b[0]*(1-a))+','+Math.round(t[1]*a+b[1]*(1-a))+','+Math.round(t[2]*a+b[2]*(1-a))+')';}break;}}e=e.parentElement;}return top||'rgb(255,255,255)';} var m = document.querySelector('.qagent-settings-dialog .qagent-status-msg'); var r = document.querySelector('.qagent-settings-dialog .qagent-status-row'); var ms = getComputedStyle(m), rs = getComputedStyle(r); return { fg: ms.color, bg: effBg(r), raw: rs.backgroundColor, len: (m.textContent || '').length }; });
    await dp.evaluate(function () { if (frappe.ui.set_theme) { frappe.ui.set_theme('light'); } });
    var lr = ratio(k2light.fg, k2light.bg);
    var dr = ratio(k2dark.fg, k2dark.bg);
    Q.add('K2', k2light.len > 0 && lr >= 4.5 && dr >= 4.5, 'light=' + lr + ' dark=' + dr + ' len=' + k2light.len + ' fg=' + k2light.fg + ' bg=' + k2light.bg + ' raw=' + k2light.raw);
    await shot(dp, 'settings_test_image_1366x641.png');

    await dp.evaluate(function () { var d = document.querySelector('.modal'); if (d) { d.style.display = 'none'; } });
    await dc.close();
    await pc.close();
    await tc.close();
  } catch (err) {
    Q.add('RUN', false, err && err.message ? err.message.slice(0, 160) : 'error');
  } finally {
    try { Q.baseUrl('set', orig); } catch (e) {}
    try { Q.rl('set', rlOrig); } catch (e) {}
    try { fs.writeFileSync(QA + '/.qa_sessions', ''); } catch (e) {}
    try { Q.deleteSid(sid); } catch (e) {}
    try { if (browser) { await browser.close(); } } catch (e) {}
    try { server.close(); } catch (e) {}
  }
  var out = Q.results;
  var lines = ['| ID | Result | Detail |', '| --- | --- | --- |'];
  var fail = 0;
  for (var i = 0; i < out.length; i++) {
    if (!out[i].pass) { fail++; }
    lines.push('| ' + out[i].id + ' | ' + (out[i].pass ? 'PASS' : 'FAIL') + ' | ' + String(out[i].detail).replace(/\|/g, '/') + ' |');
  }
  lines.push('');
  lines.push('PASS ' + (out.length - fail) + ' / ' + out.length);
  fs.writeFileSync('/home/vaibhav/frappe-v16/qagent_audit_2026-12-07_part1_extra.md', lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exit(fail ? 1 : 0);
}

main();
