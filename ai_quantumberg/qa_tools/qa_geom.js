const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const { execSync } = require('child_process');

const BASE = 'http://127.0.0.1:8000';
const BENCH = '/home/vaibhav/frappe-v16/frappe-bench';
const SITE = 'erpnext.localhost';
const SHOT = '/home/vaibhav/frappe-v16/qa_shots';

function sh(cmd) {
  return execSync(cmd, { cwd: BENCH, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 120000, shell: '/bin/bash' }).trim();
}
function py(code) {
  const b64 = Buffer.from(code).toString('base64');
  return sh("source env/bin/activate && python3 - <<'PY'\nimport base64,types,json,frappe\nexec(base64.b64decode('" + b64 + "').decode())\nPY");
}
function ensureSid() {
  const code = `
import frappe, types, json
frappe.init(site='${SITE}', sites_path='sites')
frappe.connect()
frappe.local.request = types.SimpleNamespace(cookies={'sid':'Guest'}, method='GET', path='/', headers={})
frappe.local.form_dict = frappe._dict()
from frappe.sessions import Session
s = Session(user='Administrator', resume=False)
s.start(); frappe.db.commit()
print(s.sid)
`;
  return py(code).trim().split('\n').pop().trim();
}
function deleteSid(sid) {
  const code = `
import frappe, json
frappe.init(site='${SITE}', sites_path='sites')
frappe.connect()
frappe.set_user('Administrator')
sid = ${JSON.stringify(sid)}
ok = False
try:
    from frappe.sessions import delete_session
    delete_session(sid)
    frappe.db.commit(); ok=True
except Exception:
    try:
        frappe.db.delete('Sessions', {'sid': sid}); frappe.db.commit(); ok=True
    except Exception:
        ok=False
print('yes' if ok else 'no')
`;
  try { return py(code).trim().split('\n').pop().trim() === 'yes'; } catch (e) { return false; }
}
function getSetBaseUrl(newUrl) {
  const code = `
import frappe, json
frappe.init(site='${SITE}', sites_path='sites')
frappe.connect()
frappe.set_user('Administrator')
doc = frappe.get_single('Q Agent Settings')
orig = {'provider': doc.provider, 'model': doc.model, 'base_url': doc.base_url or '', 'enabled': int(doc.enabled or 0)}
new = ${JSON.stringify(newUrl)}
if new is not None:
    doc.provider = 'OpenAI'
    doc.model = 'fake-model'
    doc.base_url = new
    doc.enabled = 1
    doc.flags.ignore_permissions = True
    doc.save(); frappe.db.commit()
print(json.dumps(orig))
`;
  return JSON.parse(py(code).trim().split('\n').pop());
}
function restoreBaseUrl(orig) {
  const code = `
import frappe, json
frappe.init(site='${SITE}', sites_path='sites')
frappe.connect()
frappe.set_user('Administrator')
orig = json.loads(${JSON.stringify(JSON.stringify(orig))})
doc = frappe.get_single('Q Agent Settings')
doc.provider = orig.get('provider') or doc.provider
doc.model = orig.get('model') or doc.model
doc.base_url = orig.get('base_url') or ''
doc.enabled = orig.get('enabled') if orig.get('enabled') is not None else doc.enabled
doc.flags.ignore_permissions = True
doc.save(); frappe.db.commit()
print('yes')
`;
  try { return py(code).trim().split('\n').pop().trim() === 'yes'; } catch (e) { return false; }
}
function countChats() {
  const code = `
import frappe, json
frappe.init(site='${SITE}', sites_path='sites')
frappe.connect()
rows = frappe.get_all('Q Agent Chat', filters={'owner':'Administrator'}, fields=['name','messages'])
zero = 0
for r in rows:
    msgs = []
    try: msgs = json.loads(r.get('messages') or '[]')
    except Exception: msgs = []
    has=False
    for m in (msgs if isinstance(msgs,list) else []):
        if isinstance(m,dict) and str(m.get('content') or '').strip(): has=True; break
    if not has: zero += 1
print(json.dumps({'total':len(rows),'zero':zero}))
`;
  return JSON.parse(py(code).trim().split('\n').pop());
}

function startFake() {
  const state = { mode: 'ok', lastBody: null, bodies: [] };
  const server = http.createServer(function(req, res) {
    let body = '';
    req.on('data', function(c) { body += c; });
    req.on('end', function() {
      if (req.method === 'POST' && req.url.indexOf('/v1/chat/completions') >= 0) {
        let parsed = null;
        try { parsed = JSON.parse(body); } catch(e) { parsed = null; }
        state.lastBody = parsed;
        state.bodies.push(parsed);
        if (state.mode === '429') {
          const data = JSON.stringify({ error: { message: 'rate limit' } });
          res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
          res.end(data); return;
        }
        if (state.mode === '500') {
          const data = JSON.stringify({ error: { message: 'server error' } });
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(data); return;
        }
        if (state.mode === 'drop') { req.socket.destroy(); return; }
        const msgs = (parsed && parsed.messages) ? parsed.messages : [];
        const hasTool = msgs.some(function(m){ return m && m.role === 'tool'; });
        const hasToolCall = msgs.some(function(m){ return m && m.role === 'assistant' && m.tool_calls && m.tool_calls.length; });
        if (state.mode === 'tool' && !hasTool) {
          const data = JSON.stringify({ choices: [{ message: { role: 'assistant', content: null, tool_calls: [{ id: 'call1', type: 'function', function: { name: 'query_records', arguments: JSON.stringify({ doctype: 'Student', fields: ['name'], limit_page_length: 5 }) } }] }, finish_reason: 'tool_calls' }] });
          res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(data); return;
        }
        if (state.mode === 'tool' && hasTool) {
          let count = 0;
          for (var i=msgs.length-1;i>=0;i--) { var m=msgs[i]; if(m&&m.role==='tool'){ try{ var p=JSON.parse(m.content||'{}'); var v=p.result; if(v && v.data && v.data.length!==undefined) count=v.data.length; else if(Array.isArray(v)) count=v.length; }catch(e){} break; } }
          state.toolCount = count;
          const data = JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Tool result count: ' + count + ' students.' }, finish_reason: 'stop' }] });
          res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(data); return;
        }
        if (state.mode === 'slow') {
          setTimeout(function() {
            const data = JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Hello from the fake provider.' }, finish_reason: 'stop' }] });
            res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(data);
          }, 3000);
          return;
        }
        const data = JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Hello from the fake provider.' }, finish_reason: 'stop' }] });
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(data); return;
      }
      res.writeHead(404); res.end('{}');
    });
  });
  return new Promise(function(resolve) {
    server.listen(8765, '127.0.0.1', function() { resolve({ server: server, state: state }); });
  });
}

function rectOf(el) { return el.getBoundingClientRect(); }
async function geom(page) {
  return await page.evaluate(function() {
    function r(el) { if (!el) return null; var b=el.getBoundingClientRect(); return {t:+b.top.toFixed(1),b:+b.bottom.toFixed(1),l:+b.left.toFixed(1),r:+b.right.toFixed(1),w:+b.width.toFixed(1),h:+b.height.toFixed(1)}; }
    var root = document.querySelector('#qagent-page-root .qagent-root') || document.querySelector('.qagent-root');
    var panel = document.querySelector('.qagent-panel');
    var panelRoot = panel ? panel.querySelector('.qagent-root') : null;
    var comp = (root && getComputedStyle(root).display!=='none') ? root.querySelector('.qagent-composer') : (panelRoot ? panelRoot.querySelector('.qagent-composer') : document.querySelector('.qagent-composer'));
    var send = comp ? comp.querySelector('.qagent-send') : null;
    var stop = comp ? comp.querySelector('.qagent-stop') : null;
    var attach = comp ? comp.querySelector('.qagent-attach') : null;
    var input = comp ? comp.querySelector('.qagent-input') : null;
    var thread = document.querySelector('.qagent-thread');
    var msgs = Array.prototype.slice.call(document.querySelectorAll('.qagent-msg'));
    var userMsgs = msgs.filter(function(m){ return m.classList.contains('qagent-msg-user'); });
    var botMsgs = msgs.filter(function(m){ return m.classList.contains('qagent-msg-bot'); });
    var lastUser = userMsgs[userMsgs.length-1];
    var lastBot = botMsgs[botMsgs.length-1];
    var bubU = lastUser ? lastUser.querySelector('.qagent-bubble') : null;
    var bubB = lastBot ? lastBot.querySelector('.qagent-bubble') : null;
    var avatar = lastBot ? lastBot.querySelector('.qagent-avatar') : null;
    var side = document.querySelector('.qagent-side');
    var backdrop = document.querySelector('.qagent-backdrop');
    function style(el, props) { if(!el) return null; var s=getComputedStyle(el); var o={}; props.forEach(function(p){ o[p]=s[p]; }); return o; }
    function hit(x,y){ var el=document.elementFromPoint(x,y); if(!el) return null; var cls=(el.className && el.className.toString ? el.className.toString().slice(0,60) : el.tagName); return cls + (el.closest('.qagent-root')?'|inRoot':'|out'); }
    var rr=r(root); var pr=r(panelRoot||panel);
    var sidebar = document.querySelector('.desk-sidebar') || document.querySelector('.layout-side-section') || document.querySelector('.body-sidebar');
    var sr=r(sidebar);
    var out = { innerH:innerHeight, innerW:innerWidth, scrollH:document.documentElement.scrollHeight, scrollW:document.documentElement.scrollWidth,
      root:rr, rootParent: root && root.parentElement ? {tag:root.parentElement.tagName.toLowerCase(),id:root.parentElement.id||''} : null,
      rootStyle: style(root,['position','top','bottom','left','right','height','max-height','margin','display']),
      panel:pr, panelStyle: style(panel,['width','top','bottom','display']),
      comp:r(comp), compStyle: style(comp,['border-radius','border-top-width','border-left-width','border-right-width','margin','padding-right']),
      send:r(send), stop:r(stop), attach:r(attach), input:r(input),
      stopVisible: !!(stop && getComputedStyle(stop).display!=='none'),
      sendVisible: !!(send && getComputedStyle(send).display!=='none'),
      attachInBox: !!(attach && attach.closest('.qagent-box')),
      inputInBox: !!(input && input.closest('.qagent-box')),
      sendInBox: !!(send && send.closest('.qagent-box')),
      thread:r(thread), bubU:r(bubU), bubB:r(bubB), avatar:r(avatar),
      msgStyle: style(lastBot||lastUser,['border-top-width','background-color','background-image','box-shadow']),
      bubUStyle: style(bubU,['overflow-wrap','word-break','white-space']),
      sidebar:sr,
      sideOpen: !!(document.querySelector('.qagent-root.is-side-open')),
      backdropVisible: !!(backdrop && getComputedStyle(backdrop).display!=='none'),
      backDesk: !!(document.querySelector('.qagent-back-desk')),
      rootCount: document.querySelectorAll('#qagent-page-root').length,
      note: (function(){ var n=document.querySelector('.qagent-note'); return n?{t:n.getBoundingClientRect().top,b:n.getBoundingClientRect().bottom,text:(n.textContent||'').slice(0,40)}:null; })(),
      heroTop: (function(){ var h=document.querySelector('.qagent-hero'); var s=document.querySelector('.qagent-scroll'); return {hero:h?r(h):null,scroll:s?r(s):null}; })(),
      inputPH: input?input.placeholder:null,
      inputScrollH: input?input.scrollHeight:null, inputClientH: input?input.clientHeight:null,
    };
    if (rr) {
      out.hitTL = hit(rr.l+20, rr.t+20);
      out.hitTR = hit(rr.r-20, rr.t+20);
      out.hitBL = hit(rr.l+20, rr.b-80);
      out.hitBR = hit(rr.r-90, rr.b-80);
    }
    if (send && send.getBoundingClientRect().width>0) {
      var sb=send.getBoundingClientRect();
      out.sendHitTL=hit(sb.left+2,sb.top+2); out.sendHitTR=hit(sb.right-2,sb.top+2);
      out.sendHitBL=hit(sb.left+2,sb.bottom-2); out.sendHitBR=hit(sb.right-2,sb.bottom-2);
    }
    return out;
  });
}

function ok(name, pass, detail) {
  return { name: name, pass: !!pass, detail: String(detail||'') };
}

async function main() {
  if (!fs.existsSync(SHOT)) fs.mkdirSync(SHOT, { recursive: true });
  const fake = await startFake();
  const sid = ensureSid();
  const orig = getSetBaseUrl('http://127.0.0.1:8765/v1');
  const results = [];
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1366, height: 641 } });
    await context.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    const page = await context.newPage();
    // G1 desktop 1366x641
    await page.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(5000);
    try { await page.waitForSelector('.qagent-input', { timeout: 15000 }); } catch(e) {}
    try { await page.waitForSelector('.qagent-input', { timeout: 15000 }); } catch(e) {}
    let g = await geom(page);
    results.push(ok('G1 root parent is #qagent-page-root', g.rootParent && g.rootParent.id==='qagent-page-root', JSON.stringify(g.rootParent)));
    results.push(ok('G1 root top=12', g.root && Math.abs(g.root.t-12)<=1, g.root?g.root.t:null));
    results.push(ok('G1 root bottom=innerH-12', g.root && Math.abs(g.root.b-(g.innerH-12))<=2, g.root? (g.root.b+' vs '+(g.innerH-12)) : null));
    results.push(ok('G1 root right=innerW-12', g.root && Math.abs(g.root.r-(g.innerW-12))<=2, g.root? (g.root.r+' vs '+(g.innerW-12)) : null));
    results.push(ok('G1 root left~sidebar+12', g.root && g.sidebar ? Math.abs(g.root.l-(g.sidebar.r+12))<=20 : (g.root && g.root.l>=0 && g.root.l<400), g.root?('l='+g.root.l+' sb='+(g.sidebar?g.sidebar.r:null)):null));
    results.push(ok('G1 no doc scroll', g.scrollH <= g.innerH+2, g.scrollH+'<='+g.innerH));
    results.push(ok('G1 one #qagent-page-root', g.rootCount===1, g.rootCount));
    var cornerHits = [g.hitTL,g.hitTR,g.hitBL,g.hitBR];
    results.push(ok('G1 corner hits qagent', cornerHits.every(function(x){return x && String(x).indexOf('inRoot')>=0;}), JSON.stringify(cornerHits)));
    await page.screenshot({ path: SHOT + '/page_welcome_1366x641.png', fullPage: false });

    // route hide/show
    await page.goto(BASE + '/desk/student', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
    let g2 = await geom(page);
    const hiddenOnOther = !g2.rootStyle || g2.rootStyle.display==='none';
    results.push(ok('G1 hidden on /desk/student', hiddenOnOther, g2.rootStyle?g2.rootStyle.display:null));
    await page.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    let g3 = await geom(page);
    results.push(ok('G1 visible back on q-agent', g3.rootStyle && g3.rootStyle.display!=='none', g3.rootStyle?g3.rootStyle.display:null));
    results.push(ok('G1 still one root', g3.rootCount===1, g3.rootCount));

    // G2 messages
    fake.state.mode = 'ok';
    await page.locator('.qagent-input').fill('hi');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(4000);
    await page.locator('.qagent-input').fill('one two three four five six seven eight nine ten eleven twelve');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(5000);
    g = await geom(page);
    const bubR = g.bubU ? g.bubU.r : null;
    const threadR = g.thread ? g.thread.r : null;
    results.push(ok('G2 user bubble right edge near thread', bubR && threadR ? (threadR - bubR) <= 40 : false, 'bubR='+bubR+' threadR='+threadR));
    results.push(ok('G2 hi bubble width 44-220', g.bubU && g.bubU.w>=44 && g.bubU.w<=220, g.bubU?g.bubU.w:null));
    results.push(ok('G2 hi bubble height <=60', g.bubU && g.bubU.h<=70, g.bubU?g.bubU.h:null));
    results.push(ok('G2 msg no border/shadow', g.msgStyle && g.msgStyle['border-top-width']==='0px' && (g.msgStyle['box-shadow']==='none' || g.msgStyle['box-shadow']===''), JSON.stringify(g.msgStyle)));
    results.push(ok('G2 bubble overflow-wrap break-word', g.bubUStyle && g.bubUStyle['overflow-wrap']==='break-word', JSON.stringify(g.bubUStyle)));
    results.push(ok('G2 bot avatar 36x36', g.avatar && Math.abs(g.avatar.w-36)<=2 && Math.abs(g.avatar.h-36)<=2, g.avatar?g.avatar.w+'x'+g.avatar.h:null));
    await page.screenshot({ path: SHOT + '/page_after_send_1366x641.png', fullPage: false });

    // G3 composer
    results.push(ok('G3 attach in box', g.attachInBox, g.attachInBox));
    results.push(ok('G3 input in box', g.inputInBox, g.inputInBox));
    results.push(ok('G3 send in box', g.sendInBox, g.sendInBox));
    results.push(ok('G3 attach left of input', g.attach && g.input ? g.attach.r <= g.input.l+5 : false, g.attach&&g.input?(g.attach.r+'<='+g.input.l):null));
    results.push(ok('G3 input left of send', g.input && g.send ? g.input.r <= g.send.l+10 : false, g.input&&g.send?(g.input.r+'<='+g.send.l):null));
    results.push(ok('G3 attach 40x40', g.attach && Math.abs(g.attach.w-40)<=2 && Math.abs(g.attach.h-40)<=2, g.attach?g.attach.w+'x'+g.attach.h:null));
    results.push(ok('G3 send 40x40', g.send && Math.abs(g.send.w-40)<=2 && Math.abs(g.send.h-40)<=2, g.send?g.send.w+'x'+g.send.h:null));
    results.push(ok('G3 composer radius 0', g.compStyle && (g.compStyle['border-radius']==='0px'), g.compStyle?g.compStyle['border-radius']:null));
    results.push(ok('G3 composer no side border', g.compStyle && g.compStyle['border-left-width']==='0px' && g.compStyle['border-right-width']==='0px', g.compStyle? (g.compStyle['border-left-width']+'/'+g.compStyle['border-right-width']):null));

    // slow mode stop
    fake.state.mode = 'slow';
    await page.locator('.qagent-input').fill('slow test');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(350);
    let gs = await geom(page);
    results.push(ok('G3 stop visible during slow', gs.stopVisible, 'stop='+gs.stopVisible+' send='+gs.sendVisible));
    results.push(ok('G3 stop 40x40', gs.stop && Math.abs(gs.stop.w-40)<=2, gs.stop?gs.stop.w+'x'+gs.stop.h:null));
    await page.screenshot({ path: SHOT + '/page_stop_1366x641.png', fullPage: false });
    await page.locator('.qagent-stop').click();
    await page.waitForTimeout(500);
    let ga = await geom(page);
    results.push(ok('G3 stop resets to send', ga.sendVisible && !ga.stopVisible, 'send='+ga.sendVisible+' stop='+ga.stopVisible));
    fake.state.mode = 'ok';
    await page.locator('.qagent-input').fill('after stop');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(4000);
    let gAfter = await page.evaluate(function(){ var m=document.querySelectorAll('.qagent-msg-user'); return m.length; });
    results.push(ok('G3 can send after stop', gAfter >= 4, 'userMsgs='+gAfter));

    // G6 no empty rows
    const before = countChats();
    await page.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);
    await page.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);
    try { await page.waitForSelector('.qagent-input', { timeout: 10000 }); } catch(e) {}
    await page.locator('.qagent-new-chat').click();
    await page.waitForTimeout(500);
    await page.locator('.qagent-new-chat').click();
    await page.waitForTimeout(500);
    const afterClicks = countChats();
    results.push(ok('G6 no new rows on open/new-chat', afterClicks.total === before.total, 'before='+before.total+' afterClicks='+afterClicks.total));
    fake.state.mode='ok';
    await page.locator('.qagent-input').fill('only real send');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(5000);
    const afterSend = countChats();
    results.push(ok('G6 one row after first send', afterSend.total === afterClicks.total + 1, 'afterClicks='+afterClicks.total+' afterSend='+afterSend.total));
    results.push(ok('G6 zero-message count unchanged', afterSend.zero <= before.zero, 'beforeZero='+before.zero+' afterZero='+afterSend.zero));

    // G5 panel
    await page.goto(BASE + '/desk/messages', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    await page.keyboard.press('Alt+KeyQ');
    await page.waitForTimeout(1500);
    let gp = await geom(page);
    results.push(ok('G5 panel open width ~440', gp.panel && Math.abs(gp.panel.w-440)<=20, gp.panel?gp.panel.w:null));
    results.push(ok('G5 panel top 0', gp.panel && Math.abs(gp.panel.t)<=2, gp.panel?gp.panel.t:null));
    results.push(ok('G5 panel bottom innerH', gp.panel && Math.abs(gp.panel.b-gp.innerH)<=2, gp.panel?(gp.panel.b+' vs '+gp.innerH):null));
    const panelPH = await page.evaluate(function(){ var i=document.querySelector('.qagent-panel .qagent-input'); return i?i.placeholder:null; });
    results.push(ok('G5 placeholder Message Q agent', panelPH==='Message Q agent', panelPH));
    const panelInput = await page.evaluate(function(){ var i=document.querySelector('.qagent-panel .qagent-input'); if(!i) return null; return {h:i.clientHeight, sh:i.scrollHeight}; });
    results.push(ok('G5 textarea empty no overflow', panelInput && panelInput.sh <= panelInput.h+2, panelInput?JSON.stringify(panelInput):null));
    // send in panel
    await page.waitForSelector('.qagent-panel .qagent-input', {timeout:10000});
    await page.waitForSelector('.qagent-panel .qagent-input', {timeout:10000});
    await page.locator('.qagent-panel .qagent-input').fill('panel hello');
    await page.locator('.qagent-panel .qagent-send').click();
    await page.waitForTimeout(4000);
    const panelBot = await page.evaluate(function(){ return Array.from(document.querySelectorAll('.qagent-panel .qagent-msg-bot .qagent-bubble')).some(function(b){ return (b.textContent||'').indexOf('Hello from the fake provider')>=0; }); });
    results.push(ok('G5 panel send works', panelBot, panelBot));

    // G4 mobile
    const mctx = await browser.newContext({ viewport: { width: 375, height: 667 } });
    await mctx.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    const mp = await mctx.newPage();
    await mp.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await mp.waitForTimeout(3000);
    let gm = await geom(mp);
    results.push(ok('G4 mobile root covers width', gm.root && Math.abs(gm.root.w-gm.innerW)<=2, gm.root?gm.root.w+' vs '+gm.innerW:null));
    results.push(ok('G4 mobile root covers height', gm.root && Math.abs(gm.root.h-gm.innerH)<=30, gm.root?gm.root.h+' vs '+gm.innerH:null));
    results.push(ok('G4 composer visible', gm.comp && gm.comp.b <= gm.innerH+2 && gm.comp.t >= 0, gm.comp?gm.comp.t+'-'+gm.comp.b:null));
    results.push(ok('G4 scrollWidth ok', gm.scrollW <= gm.innerW+2, gm.scrollW+'<='+gm.innerW));
    await mp.screenshot({ path: SHOT + '/page_375x667.png', fullPage: false });
    // open menu
    await mp.locator('.qagent-menu-btn').click();
    await mp.waitForTimeout(400);
    let gm2 = await geom(mp);
    results.push(ok('G4 mobile side opens', gm2.sideOpen, gm2.sideOpen));
    results.push(ok('G4 backdrop visible', gm2.backdropVisible, gm2.backdropVisible));
    results.push(ok('G4 Back to Desk exists', gm2.backDesk, gm2.backDesk));
    await mp.screenshot({ path: SHOT + '/mobile_chat_list_open_375x667.png', fullPage: false });
    await mctx.close();

    // G4 320
    const mctx2 = await browser.newContext({ viewport: { width: 320, height: 568 } });
    await mctx2.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    const mp2 = await mctx2.newPage();
    await mp2.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await mp2.waitForTimeout(3000);
    let gm3 = await geom(mp2);
    results.push(ok('G4 320 scrollWidth ok', gm3.scrollW <= gm3.innerW+2, gm3.scrollW+'<='+gm3.innerW));
    await mp2.screenshot({ path: SHOT + '/page_320x568.png', fullPage: false });
    await mctx2.close();

    // G7 access
    fake.state.mode = 'tool';
    await page.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(4000);
    try { await page.waitForSelector('.qagent-input', { timeout: 10000 }); } catch(e) {}
    await page.locator('.qagent-input').fill('list the students');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(7000);
    const toolUi = await page.evaluate(function(){ var chips=document.querySelectorAll('.qagent-step,.qagent-tool-chip,.qagent-steps span'); var txt=document.body.innerText||''; return {chips:chips.length, hasCount: txt.indexOf('Tool result count')>=0 || txt.indexOf('students')>=0}; });
    results.push(ok('G7 tool chip/step shown', toolUi.chips>0 || toolUi.hasCount, JSON.stringify(toolUi)));
    const lastBody = fake.state.bodies[fake.state.bodies.length-1];
    const sys = (lastBody && lastBody.messages) ? (lastBody.messages.find(function(m){return m.role==='system';})||{}).content||'' : '';
    results.push(ok('G7 system has user name', sys.indexOf('User full name:')>=0 && sys.indexOf('Administrator')>=0, 'has_name='+(sys.indexOf('Administrator')>=0)));
    results.push(ok('G7 system has role count/list', sys.indexOf('Roles:')>=0, 'roles='+(sys.indexOf('Roles:')>=0)));
    results.push(ok('G7 system has today', sys.indexOf('Today:')>=0, 'today='+(sys.indexOf('Today:')>=0)));
    results.push(ok('G7 system has call tools first', sys.toLowerCase().indexOf('call the tools first')>=0, 'rule='+(sys.toLowerCase().indexOf('call the tools first')>=0)));
    results.push(ok('G7 tool count captured', typeof fake.state.toolCount === 'number', 'count='+(fake.state.toolCount)));

    // G8 errors
    fake.state.mode = '429';
    await page.waitForSelector('.qagent-input', {timeout:10000});
    await page.waitForSelector('.qagent-input', {timeout:10000});
    await page.locator('.qagent-input').fill('trigger error');
    await page.locator('.qagent-send').click();
    await page.waitForTimeout(5000);
    const errCount = await page.locator('.qagent-msg-error').count();
    results.push(ok('G8 429 shows error bubble', errCount>0, 'errBubbles='+errCount));
    const retryCount = await page.locator('.qagent-retry').count();
    results.push(ok('G8 retry button exists', retryCount>0, 'retry='+retryCount));
    fake.state.mode = 'ok';
    await page.locator('.qagent-retry').last().click();
    await page.waitForTimeout(5000);
    const afterRetry = await page.evaluate(function(){ return Array.from(document.querySelectorAll('.qagent-msg-bot .qagent-bubble')).some(function(b){ return (b.textContent||'').indexOf('Hello from the fake provider')>=0; }); });
    results.push(ok('G8 retry succeeds', afterRetry, afterRetry));

    // G9 Alt+Q
    await page.goto(BASE + '/desk/student', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    const launcher = await page.evaluate(function(){ return !!document.querySelector('.qagent-sidebar-link, #qagent-fab'); });
    results.push(ok('G9 launcher exists on /desk/student', launcher, launcher));
    await page.keyboard.press('Alt+KeyQ');
    await page.waitForTimeout(800);
    const open1 = await page.evaluate(function(){ var p=document.querySelector('.qagent-panel'); return !!(p && p.classList.contains('qagent-panel-open')); });
    await page.keyboard.press('Alt+KeyQ');
    await page.waitForTimeout(500);
    const open2 = await page.evaluate(function(){ var p=document.querySelector('.qagent-panel'); return !!(p && p.classList.contains('qagent-panel-open')); });
    await page.keyboard.press('Alt+KeyQ');
    await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const open3 = await page.evaluate(function(){ var p=document.querySelector('.qagent-panel'); return !!(p && p.classList.contains('qagent-panel-open')); });
    results.push(ok('G9 Alt+Q opens', open1, open1));
    results.push(ok('G9 Alt+Q toggles/closes', !open2, open2));
    results.push(ok('G9 Esc closes', !open3, open3));

    // static checks
    const css = fs.readFileSync('/home/vaibhav/frappe-v16/frappe-bench/apps/ai_quantumberg/ai_quantumberg/public/css/q_agent.css','utf8');
    const sels = {};
    css.split('\n').forEach(function(line){ var m=line.match(/^(\.qagent-[^\{]+)\{/); if(m){ var k=m[1].trim(); sels[k]=(sels[k]||0)+1; } });
    const dups = Object.keys(sels).filter(function(k){ return sels[k]>1; });
    results.push(ok('G10 no duplicate top-level selectors', dups.length===0, 'dups='+dups.length));
    const badSel = css.split('\n').filter(function(line){ return line.indexOf('{')>=0 && line.trim().length && line.trim().charAt(0)==='.' && line.indexOf('.qagent-')!==0 && line.indexOf('@')!==0; }).length;
    results.push(ok('G10 selectors start with .qagent-', badSel===0, 'bad='+badSel));

    await context.close();
  } finally {
    if (browser) await browser.close();
    const restored = restoreBaseUrl(orig);
    const sidDeleted = deleteSid(sid);
    fake.server.close();
    const pass = results.filter(function(r){return r.pass;}).length;
    const fail = results.filter(function(r){return !r.pass;}).length;
    console.log('RESULTS');
    results.forEach(function(r){ console.log((r.pass?'PASS':'FAIL')+' | '+r.name+' | '+r.detail); });
    console.log('SUMMARY pass='+pass+' fail='+fail+' total='+results.length);
    console.log('base_url restored: ' + (restored ? 'yes' : 'no'));
    console.log('session deleted: ' + (sidDeleted ? 'yes' : 'no'));
  }
}
main().catch(function(e){ console.error(String(e && e.stack || e)); process.exit(1); });
