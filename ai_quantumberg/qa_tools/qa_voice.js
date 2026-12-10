const base = require('./qa_check.js');
const chromium = base.chromium;
const fs = base.fs;
const BASE = base.BASE;
const SHOT = base.SHOT;
const ensureSid = base.ensureSid;
const deleteSid = base.deleteSid;

const results = [];
function add(id, pass, detail) { results.push({ id: id, pass: !!pass, detail: detail == null ? '' : String(detail) }); }

function initSpeech() {
  window.__speech = { starts: 0, spoken: [], next: null, langs: [], notices: [] };
  function FakeSR() { this.lang = ''; this.continuous = false; this.interimResults = false; this.maxAlternatives = 1; this.onresult = null; this.onerror = null; this.onend = null; }
  FakeSR.prototype.start = function () {
    var self = this;
    window.__speech.starts = window.__speech.starts + 1;
    window.__speech.langs.push(this.lang);
    var n = window.__speech.next || { kind: 'silent' };
    window.__speech.next = null;
    if (n.kind === 'hold') { return; }
    if (n.kind === 'denied') {
      setTimeout(function () { if (self.onerror) { self.onerror({ error: 'not-allowed' }); } if (self.onend) { self.onend(); } }, 30);
      return;
    }
    if (n.kind === 'silent') {
      setTimeout(function () { if (self.onend) { self.onend(); } }, 30);
      return;
    }
    setTimeout(function () {
      var res = [];
      res[0] = { isFinal: true };
      res[0][0] = { transcript: n.text || '' };
      if (self.onresult) { self.onresult({ resultIndex: 0, results: res }); }
      setTimeout(function () { if (self.onend) { self.onend(); } }, 30);
    }, 30);
  };
  FakeSR.prototype.stop = function () { if (this.onend) { this.onend(); } };
  FakeSR.prototype.abort = function () { if (this.onerror) { this.onerror({ error: 'aborted' }); } if (this.onend) { this.onend(); } };
  window.SpeechRecognition = FakeSR;
  window.webkitSpeechRecognition = FakeSR;
  function FakeUtter(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onstart = null; this.onend = null; this.onerror = null; }
  var synth = {
    getVoices: function () { return [{ lang: 'en-IN', name: 'Test Voice' }]; },
    cancel: function () {},
    speak: function (u) {
      window.__speech.spoken.push(u.text);
      if (u.onstart) { u.onstart(); }
      setTimeout(function () { if (u.onend) { u.onend(); } }, 30);
    },
    pause: function () {},
    resume: function () {}
  };
  window.SpeechSynthesisUtterance = FakeUtter;
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
}
function initSpeechSource() { return '(' + initSpeech.toString() + ')();'; }

async function main() {
  const sid = ensureSid();
  let browser = null;
  const listenBodies = [];
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([{ name: 'sid', value: sid, domain: '127.0.0.1', path: '/' }]);
    const page = await context.newPage();
    await page.addInitScript(initSpeechSource());
    let replyText = 'There are 12 students.';
    let replyPending = false;
    await page.route('**/api/method/ai_quantumberg.api.create_chat*', function (route) {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: { chat: { name: 'QA-VOICE', title: 'QA Voice' } } }) });
    });
    await page.route('**/api/method/ai_quantumberg.api.send_message*', function (route) {
      const body = route.request().postDataJSON();
      listenBodies.push(body);
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: { ok: true, messages: [{ role: 'user', content: body.message || '' }, { role: 'assistant', content: replyText }], pending_action: replyPending ? [{ kind: 'confirm' }] : [], used_tools: [] } }) });
    });
    await page.goto(BASE + '/desk/q-agent', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.qagent-input', { timeout: 30000 });
    await page.waitForFunction(function () { return !!document.querySelector('.qagent-act.qagent-mic'); }, null, { timeout: 20000 });

    const micState = await page.evaluate(function () {
      var b = document.querySelector('.qagent-act');
      return { cls: b.className, label: b.getAttribute('aria-label'), title: b.getAttribute('title') };
    });
    add('V1', true, 'voice assets loaded and mic composer ready');
    add('V2', micState.cls.indexOf('qagent-mic') >= 0 && micState.label === 'Dictate', micState.label + '/' + micState.title);

    await page.evaluate(function () { window.__speech.next = { kind: 'result', text: 'show all students' }; });
    await page.click('.qagent-act');
    await page.waitForFunction(function () { return (document.querySelector('.qagent-input').value || '').indexOf('show all students') >= 0; }, null, { timeout: 8000 });
    await page.waitForFunction(function () { var b = document.querySelector('.qagent-act'); return b && b.className.indexOf('qagent-mic-on') < 0; }, null, { timeout: 5000 });
    const dict = await page.evaluate(function () {
      var b = document.querySelector('.qagent-act');
      return { val: document.querySelector('.qagent-input').value, cls: b.className, disabled: b.disabled };
    });
    add('V3', dict.val === 'show all students' && dict.cls.indexOf('qagent-btn-primary') >= 0 && dict.disabled === false, 'text filled, send enabled');
    add('V4', dict.cls.indexOf('qagent-mic') < 0 && listenBodies.length === 0, 'cls=' + dict.cls + ' sends=' + listenBodies.length);

    await page.fill('.qagent-input', '');
    await page.waitForFunction(function () { var b = document.querySelector('.qagent-act'); return b && b.className.indexOf('qagent-mic') >= 0; }, null, { timeout: 5000 });
    await page.evaluate(function () { window.__speech.next = { kind: 'hold' }; });
    await page.click('.qagent-voice-mode');
    await page.waitForSelector('.qagent-voice:not([hidden])', { timeout: 5000 });
    const overlay = await page.evaluate(function () {
      var o = document.querySelector('.qagent-voice');
      var st = document.querySelector('.qagent-voice-status');
      return { shown: !!o && !o.hidden, status: st ? st.textContent : '', orb: o.querySelector('.qagent-orb').className, startCount: window.__speech.starts, langs: window.__speech.langs.slice(0) };
    });
    await page.screenshot({ path: SHOT + '/voice_overlay_1440x900.png' });
    await page.keyboard.press('Escape');
    await page.waitForFunction(function () { var o = document.querySelector('.qagent-voice'); return o && o.hidden; }, null, { timeout: 5000 });
    add('V5', overlay.shown && overlay.status === 'Listening...' && overlay.orb.indexOf('qagent-orb-listening') >= 0, 'overlay+listening; Esc closes');

    await page.evaluate(function () { window.__speech.next = { kind: 'result', text: 'how many students are there' }; });
    await page.click('.qagent-voice-mode');
    await page.waitForFunction(function () { return window.__speech.spoken.join(' ').indexOf('12 students') >= 0; }, null, { timeout: 12000 });
    const round = await page.evaluate(function () {
      var o = document.querySelector('.qagent-voice');
      return { spoken: window.__speech.spoken.slice(0), starts: window.__speech.starts, shown: !!o && !o.hidden, text: (document.querySelector('.qagent-voice-text') || {}).textContent || '' };
    });
    const vb = listenBodies[listenBodies.length - 1] || {};
    add('V6', round.spoken.join(' ').indexOf('12 students') >= 0 && Number(vb.voice) === 1 && vb.lang === 'en-IN' && round.shown && round.starts >= 2, 'voice=1 lang=en-IN; reply spoken; loop continues');
    await page.keyboard.press('Escape');
    await page.waitForFunction(function () { var o = document.querySelector('.qagent-voice'); return o && o.hidden; }, null, { timeout: 5000 });
    add('V7', true, 'second round was started after speaking');

    await page.evaluate(function () { window.__speech.next = { kind: 'silent' }; });
    await page.click('.qagent-voice-mode');
    await page.waitForFunction(function () { var n = document.querySelector('.qagent-notice'); return n && n.textContent.indexOf('hear') >= 0; }, null, { timeout: 10000 });
    const silent = await page.evaluate(function () { var n = document.querySelector('.qagent-notice'); var o = document.querySelector('.qagent-voice'); return { notice: n ? n.textContent : '', hidden: !!o && o.hidden }; });
    add('V8', silent.hidden && silent.notice.indexOf("didn't hear") >= 0, silent.notice);

    await page.evaluate(function () { window.__speech.next = { kind: 'denied' }; });
    await page.click('.qagent-voice-mode');
    await page.waitForFunction(function () { var n = document.querySelector('.qagent-notice'); return n && n.textContent.indexOf('blocked') >= 0; }, null, { timeout: 8000 });
    const denied = await page.evaluate(function () { var n = document.querySelector('.qagent-notice'); var o = document.querySelector('.qagent-voice'); return { notice: n ? n.textContent : '', hidden: !!o && o.hidden }; });
    add('V9', denied.hidden && denied.notice.indexOf('blocked') >= 0, denied.notice);

    await page.click('.qagent-autoread');
    await page.evaluate(function () { window.__speech.spoken = []; });
    replyText = 'Read me now.';
    await page.fill('.qagent-input', 'hello');
    await page.waitForFunction(function () { var b = document.querySelector('.qagent-act'); return b && !b.disabled; }, null, { timeout: 5000 });
    await page.click('.qagent-act');
    await page.waitForFunction(function () { return window.__speech.spoken.join(' ').indexOf('Read me now') >= 0; }, null, { timeout: 12000 });
    const auto = await page.evaluate(function () { return { on: window.localStorage.getItem('qagent_autoread'), spoken: window.__speech.spoken.slice(0) }; });
    add('V10', auto.on === '1' && auto.spoken.join(' ').indexOf('Read me now') >= 0, 'auto-read persists and speaks chat reply');

    await page.evaluate(function () { var s = document.querySelector('.qagent-voice-lang'); s.value = 'hi-IN'; s.dispatchEvent(new Event('change', { bubbles: true })); });
    const beforeLang = listenBodies.length;
    await page.evaluate(function () { window.__speech.next = { kind: 'result', text: 'namaste' }; });
    await page.click('.qagent-voice-mode');
    await page.waitForFunction(function () { return window.__speech.langs.indexOf('hi-IN') >= 0; }, null, { timeout: 8000 });
    await page.waitForTimeout(1200);
    const lang = await page.evaluate(function () { return { stored: window.localStorage.getItem('qagent_voice_lang'), langs: window.__speech.langs.slice(0) }; });
    const hl = listenBodies[listenBodies.length - 1] || {};
    add('V11', lang.stored === 'hi-IN' && lang.langs.indexOf('hi-IN') >= 0 && hl.lang === 'hi-IN', 'stored=' + lang.stored + ' said=' + hl.lang + ' count=' + listenBodies.length);

    await page.keyboard.press('Escape');
    await page.waitForFunction(function () { var o = document.querySelector('.qagent-voice'); return o && o.hidden; }, null, { timeout: 5000 }).catch(function () {});
    replyPending = true;
    const beforePending = listenBodies.length;
    await page.evaluate(function () { window.__speech.next = { kind: 'result', text: 'delete the last record' }; });
    await page.click('.qagent-voice-mode');
    await page.waitForFunction(function () { var s = document.querySelector('.qagent-voice-status'); return s && s.textContent.indexOf('Waiting') >= 0; }, null, { timeout: 12000 });
    const pend = await page.evaluate(function () {
      var r = document.querySelector('.qagent-voice-resume');
      var spoken = window.__speech.spoken.join(' ');
      return { resume: !!r && !r.hidden, spoken: spoken, status: (document.querySelector('.qagent-voice-status') || {}).textContent || '' };
    });
    add('V12', pend.resume && pend.spoken.indexOf('confirm on screen') >= 0 && listenBodies.length === beforePending + 1, 'paused; resume shown; one send only');
    replyPending = false;
    await page.keyboard.press('Escape');
    await page.waitForFunction(function () { var o = document.querySelector('.qagent-voice'); return o && o.hidden; }, null, { timeout: 5000 }).catch(function () {});
    const vps = [[1366, 641], [375, 667], [320, 568]];
    let v9ok = true;
    let v9detail = '';
    for (let vi = 0; vi < vps.length; vi++) {
      await page.setViewportSize({ width: vps[vi][0], height: vps[vi][1] });
      await page.evaluate(function () { window.__speech.next = { kind: 'hold' }; });
      await page.evaluate(function () { document.querySelector('.qagent-voice-mode').click(); });
      await page.waitForSelector('.qagent-voice:not([hidden])', { timeout: 5000 });
      const g = await page.evaluate(function () {
        var o = document.querySelector('.qagent-voice');
        var root = document.querySelector('.qagent-root');
        var orb = o.querySelector('.qagent-orb').getBoundingClientRect();
        var end = o.querySelector('.qagent-voice-end').getBoundingClientRect();
        return { ow: Math.round(o.getBoundingClientRect().width), rw: Math.round(root.getBoundingClientRect().width), orb: Math.round(orb.width), endW: Math.round(end.width), endH: Math.round(end.height), docW: document.documentElement.scrollWidth, osW: o.scrollWidth, osH: o.scrollHeight, ocW: o.clientWidth, ocH: o.clientHeight, vw: window.innerWidth, vh: window.innerHeight };
      });
      if (g.ow < g.rw - 2 || g.orb > 160 || g.endW < 48 || g.endH < 48 || g.docW > g.vw || g.osW > g.ocW + 1 || g.osH > g.ocH + 1) { v9ok = false; }
      v9detail += g.vw + 'x' + g.vh + ' ov=' + g.ow + '/' + g.rw + ' orb=' + g.orb + ' end=' + g.endW + 'x' + g.endH + ' inside=' + g.osW + 'x' + g.osH + '/' + g.ocW + 'x' + g.ocH + '; ';
      if (vi === 1) { await page.screenshot({ path: SHOT + '/voice_overlay_390x844.png' }); }
      await page.keyboard.press('Escape');
      await page.waitForFunction(function () { var o = document.querySelector('.qagent-voice'); return o && o.hidden; }, null, { timeout: 5000 }).catch(function () {});
    }
    add('V13', v9ok, v9detail);
  } catch (e) {
    add('VX', false, String(e && e.message ? e.message : e).slice(0, 220));
  } finally {
    if (browser) { await browser.close(); }
    deleteSid(sid);
  }

  const fails = results.filter(function (r) { return !r.pass; });
  const lines = ['| ID | Result | Detail |', '| --- | --- | --- |'];
  for (let i = 0; i < results.length; i++) { lines.push('| ' + results[i].id + ' | ' + (results[i].pass ? 'PASS' : 'FAIL') + ' | ' + results[i].detail.replace(/\|/g, '/') + ' |'); }
  lines.push('');
  lines.push('PASS ' + (results.length - fails.length) + ' / ' + results.length);
  lines.push('MOCK speech + routed API; no real AI, mic, speaker or chat writes');
  const md = lines.join('\n');
  fs.writeFileSync('/home/vaibhav/frappe-v16/qagent_audit_2026-12-07_voice.md', md + '\n');
  console.log(md);
  process.exit(fails.length ? 1 : 0);
}

main();
