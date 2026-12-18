var QAgentVoice = (function () {
  var QAGENT_BUILD = "20261216b1";
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var synth = window.speechSynthesis;
  var TICKS = String.fromCharCode(96, 96, 96);
  var TICK = String.fromCharCode(96);
  var RE_FENCE = new RegExp(TICKS + "[\\s\\S]*?" + TICKS, "g");
  var RE_MARK = new RegExp("[" + TICK + "*_~#>|]", "g");
  var RE_EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200D\uFE0F\uFE0E\u20E3\u{E0020}-\u{E007F}]/gu;
  var RE_KEYCAP = /[0-9#*]\uFE0F?\u20E3/g;
  var LANGS = [["en-IN", "English (India)"], ["en-US", "English (US)"], ["hi-IN", "Hindi"], ["kn-IN", "Kannada"], ["ta-IN", "Tamil"], ["te-IN", "Telugu"]];
  var FEMALE = ["zira", "heera", "hazel", "susan", "kalpana", "swara", "neerja", "sapna", "pallavi", "shruti", "samantha", "female"];
  var MALE = ["david", "mark", "ravi", "hemant", "madhur", "prabhat", "gagan", "valluvar", "mohan", "male"];
  var st = { rec: null, listening: false, aborting: false, wakeRec: null, wakeOn: false, wakeTimer: null, wakeOpts: null, token: 0, speaking: false, voices: [], voiceFns: [], audioCtx: null, audioSrc: null, audioEl: null };
  function store(key, value) {
    if (!window.localStorage) { return ""; }
    if (value === undefined) { return window.localStorage.getItem(key) || ""; }
    window.localStorage.setItem(key, value);
    return value;
  }
  function canListen() { return !!SR && window.isSecureContext === true; }
  function canSpeak() { return !!synth && !!window.SpeechSynthesisUtterance; }
  function getLang() {
    var v = store("qagent_voice_lang");
    for (var i = 0; i < LANGS.length; i++) { if (LANGS[i][0] === v) { return v; } }
    return "en-IN";
  }
  function setLang(code) {
    for (var i = 0; i < LANGS.length; i++) { if (LANGS[i][0] === code) { store("qagent_voice_lang", code); return code; } }
    return getLang();
  }
  function setDefaultLang(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i][0] === code && !store("qagent_voice_lang")) { store("qagent_voice_lang", code); return code; }
    }
    return getLang();
  }
  function langName(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i][0] === code) {
        if (code === "en-IN" || code === "en-US") { return "English"; }
        return LANGS[i][1];
      }
    }
    return String(code || "");
  }
  function normLang(lang) { return String(lang || "").replace(/_/g, "-").toLowerCase(); }
  function allVoices() {
    if (!synth || !synth.getVoices) { return []; }
    var list = synth.getVoices();
    if (list && list.length) { st.voices = list; }
    return st.voices;
  }
  function refreshVoices() {
    if (!synth || !synth.getVoices) { return st.voices; }
    var list = synth.getVoices() || [];
    if (list.length) { st.voices = list; }
    for (var i = 0; i < st.voiceFns.length; i++) { st.voiceFns[i](st.voices); }
    return st.voices;
  }
  function onVoices(fn) {
    if (typeof fn !== "function") { return; }
    st.voiceFns.push(fn);
    fn(allVoices());
  }
  function aliasesFor(base) {
    if (base === "hi") { return ["hindi", "हिन्दी", "हिंदी"]; }
    if (base === "kn") { return ["kannada", "ಕನ್ನಡ"]; }
    if (base === "ta") { return ["tamil", "தமிழ்"]; }
    if (base === "te") { return ["telugu", "తెలుగు"]; }
    if (base === "en") { return ["english"]; }
    return [];
  }
  function voiceLabel(voice) {
    return String(voice.name || "") + " " + String(voice.voiceURI || "");
  }
  function voicesFor(lang) {
    var list = allVoices();
    var want = normLang(lang);
    var base = want.split("-")[0];
    var alias = aliasesFor(base);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var code = normLang(list[i].lang);
      var matched = code === want || (base && (code === base || code.indexOf(base + "-") === 0));
      if (!matched && alias.length) {
        var label = voiceLabel(list[i]).toLowerCase();
        for (var a = 0; a < alias.length; a++) {
          if (label.indexOf(alias[a]) > -1) { matched = true; }
        }
      }
      if (matched) { out.push(list[i]); }
    }
    return out;
  }
  function hasVoice(lang) {
    return voicesFor(lang).length > 0;
  }
  function genderOf(name) {
    var n = String(name || "").toLowerCase();
    for (var i = 0; i < FEMALE.length; i++) { if (n.indexOf(FEMALE[i]) > -1) { return "female"; } }
    for (var j = 0; j < MALE.length; j++) { if (n.indexOf(MALE[j]) > -1) { return "male"; } }
    return "unknown";
  }
  function firstVoice(lang, gender) {
    var list = voicesFor(lang);
    var i;
    if (gender === "male" || gender === "female") {
      for (i = 0; i < list.length; i++) {
        var guessed = genderOf(list[i].name);
        if (guessed === gender || guessed === "unknown") { return list[i]; }
      }
      return null;
    }
    return list.length ? list[0] : null;
  }
  function pickVoice(lang) {
    var list = voicesFor(lang);
    var name = store("qagent_voice_name");
    var i;
    for (i = 0; i < list.length; i++) { if (list[i].name === name) { return list[i]; } }
    var gender = store("qagent_voice_gender");
    var picked = firstVoice(lang, gender);
    if (picked) { return picked; }
    var want = normLang(lang);
    var base = want.split("-")[0];
    for (i = 0; i < list.length; i++) { if (normLang(list[i].lang) === want) { return list[i]; } }
    for (i = 0; i < list.length; i++) { if (base && (normLang(list[i].lang) === base || normLang(list[i].lang).indexOf(base + "-") === 0)) { return list[i]; } }
    return null;
  }
  function fallbackVoice() {
    var list = allVoices();
    var i;
    for (i = 0; i < list.length; i++) {
      if (normLang(list[i].lang).indexOf("en") === 0) { return list[i]; }
    }
    return list.length ? list[0] : null;
  }
  function pitchFor(voice, gender) {
    if (gender !== "male" && gender !== "female") { return 1; }
    if (!voice) { return gender === "male" ? 0.8 : 1.15; }
    var guessed = genderOf(voice.name);
    if (guessed === gender || guessed === "unknown") { return 1; }
    return gender === "male" ? 0.8 : 1.15;
  }
  function reasonFor(code) {
    if (code === "no-speech") { return "silent"; }
    if (code === "not-allowed" || code === "service-not-allowed") { return "denied"; }
    if (code === "language-not-supported") { return "language"; }
    if (code === "network") { return "network"; }
    if (code === "aborted") { return "aborted"; }
    return "error";
  }
  function norm(value) {
    var text = String(value || "").toLowerCase();
    try {
      return text.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
    } catch (e) {
      return text.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    }
  }
  function collapseWord(word) { return String(word || "").replace(/(.)\1+/g, "$1"); }
  function wakeWordMatch(token, wanted) {
    if (token === wanted) { return true; }
    if (collapseWord(token) === collapseWord(wanted)) { return true; }
    if (wanted === "hi" && (token === "hey" || token === "hai" || token === "hiya" || token === "heya" || token === "heyy")) { return true; }
    return false;
  }
  function phraseMatch(transcript, phrase) {
    var text = norm(transcript);
    var wanted = norm(phrase);
    if (!text || !wanted) { return false; }
    var said = text.split(" ").filter(Boolean);
    var need = wanted.split(" ").filter(Boolean);
    if (!said.length || !need.length) { return false; }
    var pos = 0;
    for (var i = 0; i < need.length; i++) {
      var found = -1;
      for (var j = pos; j < said.length; j++) {
        if (wakeWordMatch(said[j], need[i])) { found = j; break; }
      }
      if (found < 0) { return false; }
      pos = found + 1;
    }
    return true;
  }
  function listen(opts) {
    var o = opts || {};
    if (!canListen() || st.listening) { return false; }
    var rec = new SR();
    var finalText = "";
    var reason = "";
    rec.lang = o.lang || getLang();
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = function (ev) {
      var interim = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var r = ev.results[i];
        var t = r[0] ? r[0].transcript : "";
        if (r.isFinal) { finalText += t; } else { interim += t; }
      }
      if (o.onInterim) { o.onInterim((finalText + " " + interim).trim()); }
    };
    rec.onerror = function (ev) { reason = reasonFor(ev && ev.error); };
    rec.onend = function () {
      var text = finalText.trim();
      var why = st.aborting ? "aborted" : (text ? "result" : (reason || "silent"));
      st.listening = false;
      st.aborting = false;
      st.rec = null;
      if (o.onEnd) { o.onEnd(why, why === "aborted" ? "" : text); }
    };
    st.rec = rec;
    st.listening = true;
    rec.start();
    return true;
  }
  function stopListening() { if (st.rec) { st.rec.stop(); } }
  function abortListening() { if (st.rec) { st.aborting = true; st.rec.abort(); } }
  function isListening() { return st.listening; }
  function plain(md) {
    var t = String(md || "");
    t = t.replace(RE_FENCE, " ");
    t = t.replace(/(^|\n)[ \t]*\|[^\n]*/g, " ");
    t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
    t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    t = t.replace(/&lt;br\s*\/?&gt;|<br\s*\/?>/gi, " ");
    t = t.replace(/(^|\n)[ \t]*(#{1,6}|>|[-*+]|\d+[.)])[ \t]+/g, "$1");
    t = t.replace(RE_KEYCAP, " ");
    t = t.replace(RE_EMOJI, " ");
    t = t.replace(RE_MARK, "");
    return t.replace(/\s+/g, " ").trim();
  }
  function hasBlock(md) {
    var t = String(md || "");
    return t.indexOf(TICKS) > -1 || /(^|\n)[ \t]*\|[^\n]*\|/.test(t);
  }
  function speechText(md) {
    var t = plain(md);
    if (hasBlock(md)) {
      var m = t.match(/^[^.!?\u0964]*[.!?\u0964]/);
      return ((m ? m[0] : t.slice(0, 160)) + " The details are on screen.").trim();
    }
    if (t.length > 500) {
      var cut = t.slice(0, 500);
      var end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "), cut.lastIndexOf("\u0964"));
      if (end > 200) { cut = cut.slice(0, end + 1); }
      return cut + " The rest is on screen.";
    }
    return t;
  }
  function chunk(text, max) {
    var parts = text.match(/[^.!?\u0964]+[.!?\u0964]*\s*/g) || [text];
    var out = [];
    var cur = "";
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      while (p.length > max) {
        var cut = p.lastIndexOf(" ", max);
        if (cut < 40) { cut = max; }
        if (cur) { out.push(cur); cur = ""; }
        out.push(p.slice(0, cut));
        p = p.slice(cut);
      }
      if ((cur + p).length > max) { out.push(cur); cur = p; } else { cur += p; }
    }
    out.push(cur);
    var clean = [];
    for (var j = 0; j < out.length; j++) { if (out[j].replace(/\s+/g, "") !== "") { clean.push(out[j].trim()); } }
    return clean;
  }
  function serverReady() {
    return typeof window.frappe !== "undefined" && !!window.frappe && typeof window.frappe.call === "function";
  }
  function unlockAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { return false; }
    if (!st.audioCtx) { st.audioCtx = new Ctx(); }
    if (st.audioCtx.state === "suspended" && st.audioCtx.resume) {
      var p = st.audioCtx.resume();
      if (p && p.then) { p.then(function () {}, function () {}); }
    }
    return true;
  }
  function stopAudio() {
    if (st.audioSrc) {
      st.audioSrc.onended = null;
      if (st.audioSrc.stop) { st.audioSrc.stop(0); }
      if (st.audioSrc.disconnect) { st.audioSrc.disconnect(); }
      st.audioSrc = null;
    }
    if (st.audioEl) {
      st.audioEl.onended = null;
      st.audioEl.onerror = null;
      st.audioEl.pause();
      if (st.audioEl.qagentUrl && window.URL && window.URL.revokeObjectURL) { window.URL.revokeObjectURL(st.audioEl.qagentUrl); }
      st.audioEl = null;
    }
  }
  function base64Buffer(data) {
    var bin = window.atob(data);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) { bytes[i] = bin.charCodeAt(i); }
    return bytes.buffer;
  }
  function finishServer(mine, o) {
    if (st.token === mine && st.speaking) {
      st.speaking = false;
      if (o.onEnd) { o.onEnd(); }
    }
  }
  function localFallback(text, o, lang, mine) {
    if (st.token !== mine) { return; }
    stopAudio();
    st.speaking = false;
    speakLocal(text, o, lang, mine);
  }
  function playElement(b64, mine, o, text, lang) {
    if (typeof window.Audio !== "function") { localFallback(text, o, lang, mine); return; }
    var url = "data:audio/mpeg;base64," + b64;
    var safe = window.URL && window.URL.createObjectURL && typeof window.Blob === "function";
    if (safe) { url = window.URL.createObjectURL(new window.Blob([base64Buffer(b64)], { type: "audio/mpeg" })); }
    var el = new window.Audio(url);
    el.qagentUrl = safe ? url : "";
    st.audioEl = el;
    el.onended = function () {
      if (st.audioEl === el) { st.audioEl = null; }
      if (el.qagentUrl && window.URL && window.URL.revokeObjectURL) { window.URL.revokeObjectURL(el.qagentUrl); }
      finishServer(mine, o);
    };
    el.onerror = function () {
      if (st.audioEl === el) { st.audioEl = null; }
      localFallback(text, o, lang, mine);
    };
    var played = el.play();
    if (played && played.then) {
      played.then(function () {}, function () { localFallback(text, o, lang, mine); });
    }
  }
  function playContext(b64, mine, o, text, lang) {
    var ctx = st.audioCtx;
    if (!ctx || !ctx.decodeAudioData) { return false; }
    if (ctx.state === "suspended" || ctx.state === "closed") { return false; }
    ctx.decodeAudioData(base64Buffer(b64), function (decoded) {
      if (st.token !== mine || !st.speaking) { return; }
      var src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(ctx.destination);
      src.onended = function () {
        if (st.audioSrc === src) { st.audioSrc = null; }
        finishServer(mine, o);
      };
      st.audioSrc = src;
      src.start(0);
      if (o.onStart) { o.onStart(); }
    }, function () {
      if (st.token !== mine || !st.speaking) { return; }
      playElement(b64, mine, o, text, lang);
    });
    return true;
  }
  function speakServer(text, o, lang, mine) {
    if (!serverReady()) { return false; }
    var settled = false;
    window.setTimeout(function () {
      if (settled || st.token !== mine || !st.speaking) { return; }
      if (st.audioEl || st.audioSrc) { return; }
      settled = true;
      localFallback(text, o, lang, mine);
    }, 12000);
    window.frappe.call({
      method: "ai_quantumberg.voice_tts.synthesize",
      type: "POST",
      args: { text: text, lang: lang, gender: store("qagent_voice_gender") },
      freeze: false,
      silent: true,
      callback: function (r) {
        if (settled) { return; }
        var msg = r && r.message ? r.message : null;
        if (st.token !== mine || !st.speaking) { return; }
        settled = true;
        if (!msg || !msg.ok || !msg.audio) { localFallback(text, o, lang, mine); return; }
        if (st.audioCtx && playContext(msg.audio, mine, o, text, lang)) { return; }
        playElement(msg.audio, mine, o, text, lang);
      },
      error: function () {
        if (settled) { return; }
        if (st.token !== mine || !st.speaking) { return; }
        settled = true;
        localFallback(text, o, lang, mine);
      }
    });
    return true;
  }
  function speakLocal(text, o, lang, mine) {
    if (!canSpeak()) { st.speaking = false; if (o.onEnd) { o.onEnd(); } return false; }
    var parts = chunk(text, 180);
    if (!parts.length) { st.speaking = false; if (o.onEnd) { o.onEnd(); } return false; }
    st.speaking = true;
    refreshVoices();
    synth.cancel();
    if (synth.resume) { synth.resume(); }
    var voice = pickVoice(lang);
    if (!voice) { voice = fallbackVoice(); }
    var pitch = pitchFor(voice, store("qagent_voice_gender"));
    for (var i = 0; i < parts.length; i++) {
      var u = new window.SpeechSynthesisUtterance(parts[i]);
      u.lang = lang;
      u.rate = 1;
      u.pitch = pitch;
      if (voice) { u.voice = voice; }
      if (i === 0 && o.onStart) { u.onstart = o.onStart; }
      if (i === parts.length - 1) {
        u.onend = function () { if (st.token === mine && st.speaking) { st.speaking = false; if (o.onEnd) { o.onEnd(); } } };
        u.onerror = u.onend;
      }
      synth.speak(u);
    }
    return true;
  }
  function speak(md, opts) {
    var o = opts || {};
    var lang = o.lang || getLang();
    var text = speechText(md);
    if (!text) { if (o.onEnd) { o.onEnd(); } return false; }
    st.token += 1;
    var mine = st.token;
    st.speaking = true;
    stopAudio();
    if (serverReady()) { return speakServer(text, o, lang, mine); }
    return speakLocal(text, o, lang, mine);
  }
  function wakeStatus(opts, value) { if (opts && opts.onStatus) { opts.onStatus(value); } }
  function stopWake() {
    st.wakeOn = false;
    st.wakeOpts = null;
    if (st.wakeTimer) { window.clearTimeout(st.wakeTimer); st.wakeTimer = null; }
    if (st.wakeRec) {
      var old = st.wakeRec;
      st.wakeRec = null;
      old.onresult = null;
      old.onerror = null;
      old.onend = null;
      try { old.stop(); } catch (e) {}
    }
  }
  function scheduleWake(delay) {
    if (!st.wakeOn || st.wakeTimer) { return; }
    var opts = st.wakeOpts || {};
    st.wakeTimer = window.setTimeout(function () {
      st.wakeTimer = null;
      if (!st.wakeOn) { return; }
      var rec = new SR();
      st.wakeRec = rec;
      var phrase = norm(opts.phrase || "hi") || "hi";
      rec.lang = opts.lang || getLang();
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = function (ev) {
        var text = "";
        for (var i = Math.max(0, ev.resultIndex); i < ev.results.length; i++) {
          text += (ev.results[i][0] ? ev.results[i][0].transcript : "") + " ";
        }
        if (!phraseMatch(text, phrase)) { return; }
        var heard = text;
        st.wakeOn = false;
        if (st.wakeTimer) { window.clearTimeout(st.wakeTimer); st.wakeTimer = null; }
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { rec.stop(); } catch (e) {}
        if (st.wakeRec === rec) { st.wakeRec = null; }
        wakeStatus(opts, "woken");
        if (opts.onWake) { opts.onWake(heard); }
      };
      rec.onerror = function (ev) {
        var code = (ev && ev.error) || "error";
        wakeStatus(opts, code);
        if (code === "not-allowed" || code === "service-not-allowed") { stopWake(); }
      };
      rec.onend = function () {
        if (st.wakeRec === rec) { st.wakeRec = null; }
        if (st.wakeOn && !st.wakeTimer) { scheduleWake(700); }
      };
      try {
        rec.start();
        wakeStatus(opts, "listening");
      } catch (e) {
        wakeStatus(opts, "error");
        if (st.wakeOn) { scheduleWake(1500); }
      }
    }, delay || 100);
  }
  function startWake(opts) {
    if (!canListen() || st.listening) { wakeStatus(opts, "unsupported"); return false; }
    stopWake();
    st.wakeOpts = opts || {};
    st.wakeOn = true;
    scheduleWake(100);
    return true;
  }
  function isWakeOn() { return !!st.wakeOn; }

  function prime() {
    if (!synth || !canSpeak()) { return false; }
    var u = new window.SpeechSynthesisUtterance("Ready.");
    u.lang = "en-US";
    u.volume = 0;
    u.rate = 1;
    u.pitch = 1;
    synth.speak(u);
    return true;
  }
  function stopSpeaking() { st.token += 1; st.speaking = false; stopAudio(); if (synth) { synth.cancel(); } }
  function isSpeaking() { return st.speaking; }
  if (synth && synth.addEventListener) { synth.addEventListener("voiceschanged", refreshVoices); }
  else if (synth) { synth.onvoiceschanged = refreshVoices; }
  refreshVoices();
  return {
    canListen: canListen, canSpeak: canSpeak, langs: LANGS, getLang: getLang, setLang: setLang, setDefaultLang: setDefaultLang, langName: langName,
    listen: listen, stopListening: stopListening, abortListening: abortListening, isListening: isListening,
    speak: speak, stopSpeaking: stopSpeaking, isSpeaking: isSpeaking, speechText: speechText, store: store,
    voicesFor: voicesFor, firstVoice: firstVoice, genderOf: genderOf, hasVoice: hasVoice, onVoices: onVoices,
    refreshVoices: refreshVoices, fallbackVoice: fallbackVoice, prime: prime, serverReady: serverReady, unlockAudio: unlockAudio,
    startWake: startWake, stopWake: stopWake, isWakeOn: isWakeOn
  };
})();
