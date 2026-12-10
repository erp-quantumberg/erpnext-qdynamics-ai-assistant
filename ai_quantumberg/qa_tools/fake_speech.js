(function () {
  var fx = { srs: [], spoken: [], queue: [], cancels: 0 };
  function FakeSR() { this.lang = ""; this.started = false; fx.srs.push(this); }
  FakeSR.prototype.start = function () { if (this.started) { throw new Error("InvalidStateError"); } this.started = true; };
  FakeSR.prototype.stop = function () { this.started = false; if (this.onend) { this.onend(); } };
  FakeSR.prototype.abort = function () { this.started = false; if (this.onend) { this.onend(); } };
  function last() { return fx.srs[fx.srs.length - 1]; }
  fx.emitInterim = function (text) { var res = [{ transcript: text }]; res.isFinal = false; last().onresult({ resultIndex: 0, results: [res] }); };
  fx.emitFinal = function (text) { var r = last(); var res = [{ transcript: text }]; res.isFinal = true; r.onresult({ resultIndex: 0, results: [res] }); r.started = false; r.onend(); };
  fx.emitError = function (code) { var r = last(); r.onerror({ error: code }); r.started = false; r.onend(); };
  fx.emitSilence = function () { fx.emitError("no-speech"); };
  function FakeUtt(t) { this.text = t; this.lang = ""; this.rate = 1; this.pitch = 1; this.voice = null; }
  window.SpeechSynthesisUtterance = FakeUtt;
  var synth = {
    speaking: false,
    getVoices: function () { return [{ lang: "en-IN", name: "Fake voice", localService: true }]; },
    speak: function (u) { fx.spoken.push(u); fx.queue.push(u); this.speaking = true; },
    cancel: function () { fx.cancels += 1; fx.queue = []; this.speaking = false; }
  };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  fx.finishSpeech = function () { while (fx.queue.length) { var u = fx.queue.shift(); if (u.onstart) { u.onstart(); } if (u.onend) { u.onend(); } } synth.speaking = false; };
  window.SpeechRecognition = FakeSR;
  window.webkitSpeechRecognition = FakeSR;
  window.__fakeSpeech = fx;
})();
