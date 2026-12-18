var QAgentVoiceUI = (function () {
  var QAGENT_BUILD = "20261216b1";
  var inst = null;
  var st = { on: false, phase: "idle", silent: 0, readIndex: -1, roundLang: "", nextLang: "", lastSpeakText: "", lastSpeakOpts: null, noVoice: {}, voiceWatch: false, enabled: true, wakeEnabled: false, wakePhrase: "hi", wakeGreeting: "Hi! How can I help you?" };
  var STOP_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>';
  function q(sel) { return $(inst.root).find(sel); }
  function one(sel) { return q(sel)[0] || null; }
  function canListen() { return !!(window.QAgentVoice && window.QAgentVoice.canListen()); }
  function canSpeak() { return !!(window.QAgentVoice && (window.QAgentVoice.canSpeak() || (window.QAgentVoice.serverReady && window.QAgentVoice.serverReady()))); }
  function voiceUsable() { return !!(st.enabled && canListen()); }
  function speakUsable() { return !!(st.enabled && canSpeak()); }
  function notice(msg, isError) { if (inst && inst.showNotice) { inst.showNotice(msg, !!isError); } }
  function setStatus(text) { var n = one(".qagent-voice-status"); if (n) { n.textContent = text; } }
  function setText(text) { var n = one(".qagent-voice-text"); if (n) { n.textContent = text || ""; } }
  function langName(code) { return window.QAgentVoice ? window.QAgentVoice.langName(code) : String(code || ""); }
  function noVoiceNotice(lang) {
    var key = String(lang || "");
    if (st.noVoice[key]) { return; }
    st.noVoice[key] = true;
    notice("No " + langName(lang) + " voice is installed on this computer. Try Microsoft Edge.", false);
  }
  function speakNow(text, opts) {
    var o = opts || {};
    st.lastSpeakText = text;
    st.lastSpeakOpts = o;
    var lang = o.lang || window.QAgentVoice.getLang();
    if (!o.lang) { o.lang = lang; }
    if (window.QAgentVoice.unlockAudio) { window.QAgentVoice.unlockAudio(); }
    if (window.QAgentVoice.refreshVoices) { window.QAgentVoice.refreshVoices(); }
    var started = window.QAgentVoice.speak(text, o);
    window.setTimeout(function () { window.QAgentVoice.refreshVoices(); }, 800);
    window.setTimeout(function () { window.QAgentVoice.refreshVoices(); }, 2000);
    if (!(window.QAgentVoice.serverReady && window.QAgentVoice.serverReady()) && !window.QAgentVoice.hasVoice(lang)) {
      window.setTimeout(function () {
        window.QAgentVoice.refreshVoices();
        if (!window.QAgentVoice.hasVoice(lang)) { noVoiceNotice(lang); }
      }, 1200);
    }
    return started;
  }
  function setPhase(phase) {
    st.phase = phase;
    var orb = one(".qagent-orb");
    if (orb) { orb.className = "qagent-orb qagent-orb-" + phase; }
    var labels = { listening: "Listening...", thinking: "Thinking...", speaking: "Speaking...", paused: "Waiting for your confirmation", idle: "" };
    setStatus(labels[phase] || "");
    var r = one(".qagent-voice-resume");
    if (r) { r.hidden = phase !== "paused"; }
    var act = one(".qagent-act");
    if (act) { if (phase === "listening") { $(act).addClass("qagent-mic-on"); } else { $(act).removeClass("qagent-mic-on"); } }
  }
  function setOverlay(show) { var n = one(".qagent-voice"); if (n) { n.hidden = !show; } }
  function toggleMore(show) {
    var m = one(".qagent-more-menu");
    if (m) { m.hidden = !show; }
    var b = one(".qagent-more-btn");
    if (b) { b.setAttribute("aria-expanded", show ? "true" : "false"); }
  }
  function autoReadOn() { return window.QAgentVoice.store("qagent_autoread") === "1"; }
  function applyAutoRead() {
    var on = autoReadOn();
    q(".qagent-autoread").toggleClass("qagent-on", on).attr("aria-pressed", on ? "true" : "false");
    q(".qagent-more-item[data-more='read']").toggleClass("qagent-on", on);
  }
  function toggleAutoRead() {
    window.QAgentVoice.store("qagent_autoread", autoReadOn() ? "" : "1");
    applyAutoRead();
  }
  function dictate() {
    if (!canListen()) { return; }
    if (window.QAgentVoice.isListening()) { window.QAgentVoice.stopListening(); return; }
    var input = q(".qagent-input");
    var base = input.val() || "";
    var lang = window.QAgentVoice.getLang();
    var started = window.QAgentVoice.listen({
      lang: lang,
      onInterim: function (text) {
        input.val((base ? base + " " : "") + text);
        if (inst.autoGrow) { inst.autoGrow(); }
        if (inst.updateComposer) { inst.updateComposer(); }
      },
      onEnd: function (why, text) {
        q(".qagent-act").removeClass("qagent-mic-on");
        if (why === "result") {
          input.val((base ? base + " " : "") + text);
          if (inst.autoGrow) { inst.autoGrow(); }
          if (inst.updateComposer) { inst.updateComposer(); }
          input.focus();
        } else if (why === "denied") {
          notice("Microphone is blocked. Allow it in the address bar.", true);
        } else if (why === "network" || why === "language") {
          notice("Voice recognition for " + langName(lang) + " is not available right now.", true);
        }
        if (inst.updateComposer) { inst.updateComposer(); }
      }
    });
    if (started) { q(".qagent-act").addClass("qagent-mic-on"); }
  }
  function listenRound(lang) {
    if (!st.on) { return; }
    var code = lang || window.QAgentVoice.getLang();
    st.roundLang = code;
    setPhase("listening");
    window.QAgentVoice.listen({
      lang: code,
      onInterim: function (text) { setText(text); },
      onEnd: onRoundEnd
    });
  }
  function onRoundEnd(why, text) {
    if (!st.on) { return; }
    if (why === "result") {
      st.silent = 0;
      setPhase("thinking");
      setText(text);
      var lang = window.QAgentVoice.getLang();
      inst.sendText(text, { voice: 1, lang: lang }).then(function (reply) {
        if (!st.on) { return; }
        if (reply && reply.hasConfirm) {
          setPhase("paused");
          speakNow("Please confirm on screen.", { lang: lang });
          return;
        }
        var answer = reply && reply.text ? reply.text : "";
        setPhase("speaking");
        setText(answer.slice(-200));
        speakNow(answer, { lang: lang, onEnd: function () {
          if (st.on && st.phase === "speaking") { listenRound(lang); }
        } });
      }, function () {
        end("The request failed. Voice mode ended.");
      });
      return;
    }
    if (why === "silent") {
      st.silent += 1;
      if (st.silent >= 2) { end("I didn't hear anything. Voice mode ended."); } else { listenRound(); }
      return;
    }
    if (why === "aborted") {
      if (st.nextLang) {
        var next = st.nextLang;
        st.nextLang = "";
        listenRound(next);
      }
      return;
    }
    if (why === "denied") { end("Microphone is blocked. Allow it in the address bar."); return; }
    if (why === "network" || why === "language") { end("Voice recognition for " + langName(st.roundLang || window.QAgentVoice.getLang()) + " is not available right now."); return; }
    end("Voice recognition is not available right now.");
  }
  function end(message) {
    st.on = false;
    st.nextLang = "";
    st.roundLang = "";
    st.lastSpeakText = "";
    st.lastSpeakOpts = null;
    setPhase("idle");
    if (window.QAgentVoice) { window.QAgentVoice.stopSpeaking(); window.QAgentVoice.abortListening(); }
    setOverlay(false);
    q(".qagent-act").removeClass("qagent-mic-on");
    if (message) { notice(message, true); }
    /* wake word disabled */
  }
  function begin(greeting) {
    if (!st.enabled) { notice("Voice is disabled in Q Agent Settings.", true); return; }
    if (!canListen()) { notice("Voice needs Chrome or Edge on localhost or HTTPS.", true); return; }
    stopWake();
    toggleMore(false);
    st.on = true;
    st.silent = 0;
    st.nextLang = "";
    st.lastSpeakText = "";
    st.lastSpeakOpts = null;
    if (inst.closeDrawer) { inst.closeDrawer(); }
    if (window.QAgentVoice.unlockAudio) { window.QAgentVoice.unlockAudio(); }
    if (window.QAgentVoice.isSpeaking()) { window.QAgentVoice.stopSpeaking(); }
    setOverlay(true);
    setText("");
    applyGender();
    buildVoices();
    if (window.QAgentVoice.prime) { window.QAgentVoice.prime(); }
    if (greeting) {
      var lang = window.QAgentVoice.getLang();
      setPhase("speaking");
      speakNow(greeting, { lang: lang, onEnd: function () {
        if (st.on && st.phase === "speaking") { listenRound(lang); }
      } });
    } else {
      listenRound();
    }
  }
  function start() { begin(""); }
  function startFromWake() { begin(st.wakeGreeting || "Hi! How can I help you?"); }
  function orbTap() {
    if (!st.on) { return; }
    if (st.phase === "speaking") {
      window.QAgentVoice.stopSpeaking();
      listenRound();
    } else if (st.phase === "listening") {
      window.QAgentVoice.stopListening();
    } else if (st.phase === "paused") {
      listenRound();
    }
  }
  function speakRestart() {
    if (!st.lastSpeakText || !window.QAgentVoice.isSpeaking()) { return; }
    var text = st.lastSpeakText;
    var opts = st.lastSpeakOpts;
    window.QAgentVoice.stopSpeaking();
    speakNow(text, opts);
  }
  function readMessage(idx) {
    var msgs = inst.messages || [];
    var m = msgs[idx];
    if (!m || m.role !== "assistant") { return; }
    var text = m.content || "";
    var btn = q(".qagent-act-read[data-read='" + idx + "']");
    if (st.readIndex === idx && window.QAgentVoice.isSpeaking()) {
      window.QAgentVoice.stopSpeaking();
      st.readIndex = -1;
      btn.html(inst.speakerIcon ? inst.speakerIcon() : "");
      btn.removeClass("qagent-reading");
      return;
    }
    st.readIndex = idx;
    btn.addClass("qagent-reading").html(STOP_SVG);
    speakNow(text, { lang: window.QAgentVoice.getLang(), onEnd: function () {
      if (st.readIndex === idx) { st.readIndex = -1; }
      btn.removeClass("qagent-reading");
      btn.html(inst.speakerIcon ? inst.speakerIcon() : "");
    } });
  }
  function reply(target, text) {
    // Speak only during active voice mode (handled by the voice flow), not for typed chat.
    return;
  }
  function esc() {
    if (!st.on) { return false; }
    end("");
    return true;
  }
  function buildLang() {
    var sel = one(".qagent-voice-lang");
    if (!sel || !window.QAgentVoice) { return; }
    sel.innerHTML = "";
    var langs = window.QAgentVoice.langs;
    for (var i = 0; i < langs.length; i++) {
      var o = document.createElement("option");
      o.value = langs[i][0];
      o.textContent = langs[i][1];
      sel.appendChild(o);
    }
    sel.value = window.QAgentVoice.getLang();
  }
  function ensureControls() {
    var lang = one(".qagent-voice-lang");
    if (!lang || one(".qagent-voice-gender") || one(".qagent-voice-name")) { return; }
    var group = document.createElement("div");
    group.className = "qagent-voice-gender";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Voice gender");
    var male = document.createElement("button");
    male.type = "button";
    male.className = "qagent-voice-gender-btn";
    male.setAttribute("data-gender", "male");
    male.setAttribute("aria-pressed", "false");
    male.textContent = "Male";
    var female = document.createElement("button");
    female.type = "button";
    female.className = "qagent-voice-gender-btn";
    female.setAttribute("data-gender", "female");
    female.setAttribute("aria-pressed", "false");
    female.textContent = "Female";
    group.appendChild(male);
    group.appendChild(female);
    var sel = document.createElement("select");
    sel.className = "qagent-voice-name";
    sel.setAttribute("aria-label", "Voice");
    if (lang.parentNode) {
      lang.parentNode.insertBefore(group, lang.nextSibling);
      lang.parentNode.insertBefore(sel, group.nextSibling);
    }
  }
  function applyGender() {
    if (!window.QAgentVoice) { return; }
    var gender = window.QAgentVoice.store("qagent_voice_gender");
    var btns = q(".qagent-voice-gender-btn");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-gender") === gender;
      $(btns[i]).toggleClass("qagent-on", on).attr("aria-pressed", on ? "true" : "false");
    }
  }
  function buildVoices() {
    var sel = one(".qagent-voice-name");
    if (!sel || !window.QAgentVoice) { return; }
    var lang = window.QAgentVoice.getLang();
    var list = window.QAgentVoice.voicesFor(lang);
    sel.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
      var o = document.createElement("option");
      o.value = list[i].name;
      o.textContent = list[i].name;
      sel.appendChild(o);
    }
    if (!list.length) { sel.value = ""; return; }
    var saved = window.QAgentVoice.store("qagent_voice_name");
    var found = "";
    for (var j = 0; j < list.length; j++) { if (list[j].name === saved) { found = saved; } }
    if (!found) {
      var gender = window.QAgentVoice.store("qagent_voice_gender");
      var pick = window.QAgentVoice.firstVoice(lang, gender);
      found = pick ? pick.name : list[0].name;
      window.QAgentVoice.store("qagent_voice_name", found);
    }
    sel.value = found;
  }
  function setGender(gender) {
    if (gender !== "male" && gender !== "female") { return; }
    window.QAgentVoice.store("qagent_voice_gender", gender);
    var lang = window.QAgentVoice.getLang();
    var pick = window.QAgentVoice.firstVoice(lang, gender);
    if (pick) {
      window.QAgentVoice.store("qagent_voice_name", pick.name);
    } else {
      var list = window.QAgentVoice.voicesFor(lang);
      window.QAgentVoice.store("qagent_voice_name", list.length ? list[0].name : "");
    }
    buildVoices();
    applyGender();
    speakRestart();
  }
  function setVoiceName(name) {
    window.QAgentVoice.store("qagent_voice_name", name || "");
    var gender = window.QAgentVoice.genderOf(name);
    if (gender === "male" || gender === "female") { window.QAgentVoice.store("qagent_voice_gender", gender); }
    applyGender();
    speakRestart();
  }
  function ensureVoiceWatch() {
    if (st.voiceWatch || !window.QAgentVoice || !window.QAgentVoice.onVoices) { return; }
    st.voiceWatch = true;
    window.QAgentVoice.onVoices(function () { buildVoices(); });
  }
  function onLangChange() {
    var code = window.QAgentVoice.setLang(this.value);
    buildVoices();
    applyGender();
    if (window.QAgentVoice.isSpeaking()) { window.QAgentVoice.stopSpeaking(); }
    if (st.on && st.phase === "listening") {
      if (window.QAgentVoice.isListening()) {
        st.nextLang = code;
        window.QAgentVoice.abortListening();
      } else {
        listenRound(code);
      }
    }
  }
  function applyWakeUi() {
    if (!inst) { return; }
    var label = st.wakeEnabled ? "Wake: On" : "Wake: Off";
    var tip = "Wake phrase: " + (st.wakePhrase || "hi") + " (editable in Q Agent Settings)";
    q(".qagent-wake-btn").toggleClass("qagent-on", !!st.wakeEnabled).attr("title", tip).attr("aria-label", label).attr("aria-pressed", st.wakeEnabled ? "true" : "false");
    q(".qagent-more-item[data-more='wake']").toggleClass("qagent-on", !!st.wakeEnabled).attr("title", tip).find("span").text(label);
  }
  function applyVoiceButtons() {
    if (!inst) { return; }
    var listenOk = voiceUsable();
    q(".qagent-voice-mode, .qagent-more-item[data-more='voice'], .qagent-wake-btn, .qagent-more-item[data-more='wake']")
      .prop("disabled", !listenOk);
    q(".qagent-autoread, .qagent-more-item[data-more='read']").toggle(speakUsable());
    applyWakeUi();
  }
  function stopWake() {
    if (window.QAgentVoice && window.QAgentVoice.stopWake) { window.QAgentVoice.stopWake(); }
    applyWakeUi();
  }
  function startWake() {
    if (!st.enabled || !st.wakeEnabled || !voiceUsable() || st.on) { return; }
    if (window.QAgentVoice.isWakeOn && window.QAgentVoice.isWakeOn()) { return; }
    window.QAgentVoice.startWake({
      phrase: st.wakePhrase,
      lang: window.QAgentVoice.getLang(),
      onStatus: function (state) {
        if (state === "listening") { setStatus("Wake word listening..."); }
        else if (state === "woken") { setStatus("Wake word heard. Starting voice mode..."); }
      },
      onWake: function () {
        if (st.on) { return; }
        notice("Wake word heard. Starting voice mode...", false);
        startFromWake();
      }
    });
    applyWakeUi();
  }
  function toggleWake() {
    st.wakeEnabled = st.wakeEnabled ? false : true;
    if (st.wakeEnabled) { startWake(); } else { stopWake(); }
    applyWakeUi();
  }
  function setWakeConfig(cfg) {
    if (!inst) { return; }
    var data = cfg || {};
    st.enabled = data.enabled === 0 || data.enabled === false ? false : true;
    st.wakeEnabled = st.enabled && (data.wake_enabled === 1 || data.wake_enabled === true);
    st.wakePhrase = String(data.wake_phrase || "hi").trim() || "hi";
    st.wakeGreeting = String(data.wake_greeting || "Hi! How can I help you?").trim() || "Hi! How can I help you?";
    if (data.default_language && window.QAgentVoice.setDefaultLang && !window.QAgentVoice.store("qagent_voice_lang")) {
      window.QAgentVoice.setDefaultLang(data.default_language);
    }
    if (data.gender && !window.QAgentVoice.store("qagent_voice_gender")) {
      window.QAgentVoice.store("qagent_voice_gender", data.gender);
    }
    if (data.reply_enabled !== undefined && !window.QAgentVoice.store("qagent_autoread")) {
      window.QAgentVoice.store("qagent_autoread", data.reply_enabled ? "1" : "0");
    }
    applyVoiceButtons();
    applyAutoRead();
    buildLang();
    applyGender();
    buildVoices();
    stopWake(); /* wake word disabled by request */
  }

  function attach(target) {
    inst = target;
    var r = $(inst.root);
    r.off(".qavoice");
    applyVoiceButtons();
    ensureControls();
    ensureVoiceWatch();
    applyAutoRead();
    buildLang();
    applyGender();
    buildVoices();
    if (window.QAgentVoice.prime) { window.QAgentVoice.prime(); }
    window.setTimeout(function () { window.QAgentVoice.refreshVoices(); }, 800);
    window.setTimeout(function () { window.QAgentVoice.refreshVoices(); }, 2000);
    window.setTimeout(function () { window.QAgentVoice.refreshVoices(); }, 4000);
    r.on("pointerdown.qavoice", function () { if (window.QAgentVoice.unlockAudio) { window.QAgentVoice.unlockAudio(); } });
    r.on("click.qavoice", ".qagent-voice-mode, .qagent-more-item[data-more='voice']", function () { start(); });
    r.on("click.qavoice", ".qagent-wake-btn, .qagent-more-item[data-more='wake']", function () { toggleMore(false); toggleWake(); });
    r.on("click.qavoice", ".qagent-autoread, .qagent-more-item[data-more='read']", function () { toggleMore(false); toggleAutoRead(); });
    r.on("click.qavoice", ".qagent-more-btn", function (ev) { ev.stopPropagation(); var m = one(".qagent-more-menu"); toggleMore(!(m && !m.hidden)); });
    r.on("click.qavoice", ".qagent-voice-end", function () { end(""); });
    r.on("click.qavoice", ".qagent-voice-resume", function () { listenRound(); });
    r.on("click.qavoice", ".qagent-orb", function () { orbTap(); });
    r.on("click.qavoice", ".qagent-act-read", function () { readMessage(Number($(this).attr("data-read"))); });
    r.on("click.qavoice", ".qagent-voice-gender-btn", function () { setGender($(this).attr("data-gender")); });
    r.on("change.qavoice", ".qagent-voice-lang", onLangChange);
    r.on("change.qavoice", ".qagent-voice-name", function () { setVoiceName(this.value); });
    $(document).off("click.qavoice").on("click.qavoice", function (ev) {
      if (!$(ev.target).closest(".qagent-more-menu, .qagent-more-btn").length) { toggleMore(false); }
    });
    if (inst.updateComposer) { inst.updateComposer(); }
  }
  return {
    attach: attach, dictate: dictate, esc: esc, reply: reply, canListen: canListen, canSpeak: canSpeak,
    setWakeConfig: setWakeConfig, startWake: startWake, stopWake: stopWake,
    readMessage: readMessage, end: end, ready: function () { return !!inst; }
  };
})();
