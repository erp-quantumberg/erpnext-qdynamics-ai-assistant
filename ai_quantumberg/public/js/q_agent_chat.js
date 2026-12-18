(function() {
var $ = window.jQuery;
var QAGENT_BUILD = "20261216b1";
var BOT_SRC = "/assets/ai_quantumberg/images/q_agent_bot.svg?v=" + QAGENT_BUILD;
var ICON_PAPERCLIP = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.19 9.19a2 2 0 0 1-2.83-2.83l8.49-8.49"/></svg>';
var ICON_ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
var ICON_MENU = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
var ICON_TRASH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
var ICON_EDIT = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
var ICON_COPY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
var ICON_DOWN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><path d="M19 12l-7 7-7-7"/></svg>';
var ICON_CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
var ICON_GRID = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
var ICON_BACK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><path d="M12 19l-7-7 7-7"/></svg>';
var ICON_MIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
var ICON_SPEAKER = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M18.36 5.64a9 9 0 0 1 0 12.72"/></svg>';
var ICON_WAVE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="10" x2="4" y2="14"/><line x1="8" y1="7" x2="8" y2="17"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="16" y1="7" x2="16" y2="17"/><line x1="20" y1="10" x2="20" y2="14"/></svg>';
var ICON_DOTS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
var ICON_STOP = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>';
var ICON_DL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>';

function qaEscape(s) {
	return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function qaSafeLink(url) {
	var u = String(url || "").trim();
	if (u.charAt(0) === "#") return true;
	if (u.indexOf("/desk") === 0) return true;
	if (/^https?:\/\//i.test(u)) return true;
	return false;
}
function qaLinkify(html) {
	var t = String(html == null ? "" : html);
	var inAnchor = false;
	return t.replace(/(<[^>]+>)|(https?:\/\/[^\s<]+)/gi, function(m, tag, url) {
		if (tag) {
			if (/^<a\s/i.test(tag)) { inAnchor = true; }
			if (/^<\/a>/i.test(tag)) { inAnchor = false; }
			return tag;
		}
		if (inAnchor) { return m; }
		var trail = "";
		while (/[.,;:!?)]$/.test(url)) { trail = url.slice(-1) + trail; url = url.slice(0, -1); }
		if (!url) { return m; }
		return '<a class="qagent-md-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + "</a>" + trail;
	});
}
function qaInline(text) {
	var t = qaEscape(text);
	t = t.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
	t = t.replace(new RegExp("\\x60([^\\x60]+)\\x60","g"), "<code class=\"qagent-code-inline\">$1</code>");
	t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
	t = t.replace(/\*([^*]+)\*/g, "<em>$1</em>");
	t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function(m, label, url) {
		if (!qaSafeLink(url)) { return qaEscape(label); }
		var safe = qaEscape(url);
		if (/^https?:\/\//i.test(url)) { return "<a class=\"qagent-md-link\" href=\"" + safe + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + label + "</a>"; }
		return "<a class=\"qagent-md-link\" href=\"" + safe + "\">" + label + "</a>";
	});
	return qaLinkify(t);
}
function qaMarkdown(text) {
	var src = String(text == null ? "" : text).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
	var lines = src.split("\n");
	var out = [];
	var i = 0;
	var n = lines.length;
	while (i < n) {
		var line = lines[i];
		if (line.slice(0,3)===String.fromCharCode(96,96,96)) {
			var lang = line.slice(3).trim();
			var code = [];
			i = i + 1;
			while (i < n && lines[i].slice(0,3)!==String.fromCharCode(96,96,96)) { code.push(lines[i]); i = i + 1; }
			i = i + 1;
			out.push('<pre class="qagent-code"><button type="button" class="qagent-code-copy">Copy</button><code class="lang-' + qaEscape(lang) + '">' + qaEscape(code.join("\n")) + "</code></pre>");
			continue;
		}
		if (/^#{1,6}\s/.test(line)) {
			var level = line.match(/^#{1,6}/)[0].length;
			out.push("<h" + level + " class=\"qagent-md-h\">" + qaInline(line.replace(/^#{1,6}\s/, "")) + "</h" + level + ">");
			i = i + 1; continue;
		}
		if (/^\s*>\s?/.test(line)) {
			out.push("<blockquote class=\"qagent-md-quote\">" + qaInline(line.replace(/^\s*>\s?/, "")) + "</blockquote>");
			i = i + 1; continue;
		}
		if (/^\s*[-*+]\s/.test(line)) {
			var items = [];
			while (i < n && /^\s*[-*+]\s/.test(lines[i])) { items.push(qaInline(lines[i].replace(/^\s*[-*+]\s/, ""))); i = i + 1; }
			var li = "";
			for (var k = 0; k < items.length; k++) { li += "<li>" + items[k] + "</li>"; }
			out.push("<ul class=\"qagent-md-list\">" + li + "</ul>");
			continue;
		}
		if (/^\s*\d+\.\s/.test(line)) {
			var oitems = [];
			while (i < n && /^\s*\d+\.\s/.test(lines[i])) { oitems.push(qaInline(lines[i].replace(/^\s*\d+\.\s/, ""))); i = i + 1; }
			var oli = "";
			for (var k2 = 0; k2 < oitems.length; k2++) { oli += "<li>" + oitems[k2] + "</li>"; }
			out.push("<ol class=\"qagent-md-list\">" + oli + "</ol>");
			continue;
		}
		if (line.indexOf("|") >= 0 && i + 1 < n && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) && lines[i + 1].indexOf("-") >= 0) {
			var headerCells = line.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|");
			i = i + 2;
			var bodyRows = [];
			while (i < n && lines[i].indexOf("|") >= 0 && lines[i].trim() !== "") {
				var cells = lines[i].replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|");
				bodyRows.push(cells); i = i + 1;
			}
			var thead = "";
			for (var h = 0; h < headerCells.length; h++) { thead += "<th>" + qaInline(headerCells[h].trim()) + "</th>"; }
			var tbody = "";
			for (var r = 0; r < bodyRows.length; r++) {
				var tr = "";
				for (var c = 0; c < bodyRows[r].length; c++) { tr += "<td>" + qaInline((bodyRows[r][c] || "").trim()) + "</td>"; }
				tbody += "<tr>" + tr + "</tr>";
			}
			out.push('<div class="qagent-table-wrap"><table class="qagent-md-table"><thead><tr>' + thead + "</tr></thead><tbody>" + tbody + "</tbody></table></div>");
			continue;
		}
		if (line.trim() === "") { i = i + 1; continue; }
		out.push("<p>" + qaInline(line) + "</p>");
		i = i + 1;
	}
	return out.join("\n");
}

function qaHasTable(text) {
	var t = String(text || "");
	return /(^|\n)\s*\|[^\n]*\|/.test(t) && /(^|\n)\s*\|?[\s:|-]+\|[^\n]*/.test(t);
}
function toolPhrase(step) {
	var n = "";
	var dt = "";
	var op = "";
	if (step && typeof step === "object") {
		n = String(step.name || "");
		dt = String(step.doctype || "");
		op = String(step.operation || "");
	} else {
		n = String(step || "");
	}
	if (n === "query_records") return "Looked up " + (dt || "records");
	if (n === "get_document") return "Opened a " + (dt || "record");
	if (n === "aggregate_records") return "Counted " + (dt || "records");
	if (n === "list_doctypes" || n === "list_education_doctypes") return "Listed DocTypes";
	if (n === "describe_doctype") return "Checked " + (dt ? dt + " fields" : "fields");
	if (n === "run_report") return "Ran a report";
	if (n === "list_reports") return "Listed reports";
	if (n === "propose_action") return "Prepared a " + (op || "change") + (dt ? " for " + dt : "");
	if (n === "get_current_context") return "Checked this page";
	if (n === "open_page") return "Opened page";
	if (n === "find_doctype") return "Resolved DocType";
	if (n === "create_file") return "Created " + String((step && step.format) || "").toUpperCase() + " file";
	if (n === "fetch_url") return "Read " + String((step && step.host) || "link");
	return "Used your data";
}

function qaRootEl(inst) { return $(inst.root).find(".qagent-root")[0] || null; }
function qaSideEl(inst) { var rootEl = qaRootEl(inst); return rootEl ? rootEl.querySelector(".qagent-side") : null; }
function qaMenuEl(inst) { var rootEl = qaRootEl(inst); return rootEl ? rootEl.querySelector(".qagent-menu-btn") : null; }
function qaDrawerLayout(inst) {
	if (inst.mode === "panel") { return true; }
	return (window.innerWidth || 0) < 768;
}
function qaApplyDrawerState(inst, open) {
	var aside = qaSideEl(inst);
	var menu = qaMenuEl(inst);
	var drawer = qaDrawerLayout(inst);
	if (menu) { menu.setAttribute("aria-expanded", open ? "true" : "false"); }
	if (!aside) { return; }
	if (drawer && !open) {
		aside.setAttribute("inert", "");
		aside.setAttribute("aria-hidden", "true");
	} else {
		aside.removeAttribute("inert");
		aside.removeAttribute("aria-hidden");
	}
}
function qaSetSideOpen(inst, open) {
	var rootEl = qaRootEl(inst);
	if (!rootEl) { return; }
	var drawer = qaDrawerLayout(inst);
	var want = !!open && drawer;
	var wasOpen = rootEl.classList.contains("is-side-open");
	if (want) { rootEl.classList.add("is-side-open"); } else { rootEl.classList.remove("is-side-open"); }
	qaApplyDrawerState(inst, want);
	if (want) {
		var aside = qaSideEl(inst);
		if (aside) { aside.setAttribute("tabindex", "-1"); aside.focus(); }
	} else {
		inst.closeGoto();
		if (wasOpen && drawer) {
			var menu = qaMenuEl(inst);
			if (menu) { menu.focus(); }
		}
	}
}

var QAgentChat = { mount: function(container, options) { var inst = new QAgentChatInstance(container, options || {}); inst.init(); return inst; } };
var QA_MAX_ATTACHMENTS = 10;
var QA_MAX_FILE_SIZE = 10 * 1024 * 1024;
var QA_ALLOWED_EXTS = ['png','jpg','jpeg','webp','gif','pdf','txt','csv','md','xlsx'];

function qaFileExt(name) { var base = String(name || ""); var dot = base.lastIndexOf("."); return dot >= 0 ? base.slice(dot + 1).toLowerCase() : ""; }
function qaSafeImageSrc(url) { var u = String(url || "").trim(); if (u.charAt(0) === "/") { return true; } if (/^https?:\/\//i.test(u)) { return true; } return false; }
function qaPadTime(n) { var x = String(n); return x.length < 2 ? "0" + x : x; }
function qaPastedImageName(file) {
	var d = new Date(); var stamp = d.getFullYear() + qaPadTime(d.getMonth() + 1) + qaPadTime(d.getDate()) + "-" + qaPadTime(d.getHours()) + qaPadTime(d.getMinutes()) + qaPadTime(d.getSeconds());
	var type = file && file.type ? String(file.type).toLowerCase() : ""; var ext = "png";
	if (type === "image/jpeg") { ext = "jpg"; } else if (type === "image/webp") { ext = "webp"; } else if (type === "image/gif") { ext = "gif"; }
	return "pasted-image-" + stamp + "." + ext;
}
function qaRenameFile(file, name) { if (!file) { return file; } if (window.File) { return new File([file], name, { type: file.type || "", lastModified: file.lastModified || new Date().getTime() }); } return file; }

var QAGENT_UID = 0;

function QAgentChatInstance(container, options) {
	this.root = container;
	this.options = options;
	this.mode = options.mode || "page";
	this.chats = [];
	this.currentChat = null;
	this.messages = [];
	this.pending = [];
	this.sending = false;
	this.bootstrap = null;
	this.attachments = [];
	this._uploadChain = Promise.resolve();
	this._uploadsPending = 0;
	this.uploadingCount = 0;
	this.hideSidebar = !!options.hideSidebar;
	this.lastText = "";
	QAGENT_UID = QAGENT_UID + 1;
	this.uid = QAGENT_UID;
}

QAgentChatInstance.prototype.escape = function(s) { return qaEscape(s); };
QAgentChatInstance.prototype.api = function(method, args, cb, err) {
	var onErr = err || function() {};
	frappe.call({ method: method, type: "POST", args: args || {}, freeze: false, silent: true, callback: function(r) { if (cb) { cb(r); } }, error: function(xhr) { onErr(xhr); } });
};
QAgentChatInstance.prototype.init = function() {
	var self = this;
	this.render();
	this.bind();
	this.loadVoice();
	this.onVisualViewport();
	this.startLayout();
	this.startDraft();
	this.loadBootstrap(function() {
		self.renderModel();
		self.loadChats(function() {
			self.applyLayout();
			self.updateComposer();
		});
	});
};

QAgentChatInstance.prototype.onVisualViewport = function() {
	var self = this;
	var vv = window.visualViewport;
	if (!vv) { return; }
	vv.addEventListener("resize", function() {
		var h = vv.height || (window.innerHeight || 0);
		var el = $(self.root)[0];
		if (el) { el.style.setProperty("--qa-vh", Math.round(h) + "px"); }
	});
};

QAgentChatInstance.prototype.startLayout = function() {
	var self = this;
	if (this.mode !== "page") { return; }
	this.applyLayout();
	$(window).off("resize.qalayout").on("resize.qalayout", function() { self.applyLayout(); });
	if (window.ResizeObserver) {
		var target = document.querySelector(".layout-main-section") || document.querySelector(".page-body") || document.body;
		this._layoutRo = new ResizeObserver(function() { self.applyLayout(); });
		this._layoutRo.observe(target);
		if (document.body && target !== document.body) { this._layoutRo.observe(document.body); }
	}
	$(document).off("click.qalayout").on("click.qalayout", ".sidebar-toggle-btn, .menu-btn-group .btn, .navbar-toggler", function() { setTimeout(function() { self.applyLayout(); }, 350); });
	$(document).off("transitionend.qalayout").on("transitionend.qalayout", ".body-sidebar, .desk-sidebar, .layout-side-section", function() { self.applyLayout(); });
};

QAgentChatInstance.prototype.applyLayout = function() {
	if (this.mode !== "page") { return; }
	var root = document.getElementById("qagent-page-root");
	var el = root ? root.querySelector(".qagent-root") : ($(this.root).find(".qagent-root")[0] || $(this.root)[0]);
	if (!el || !el.style) { return; }
	var left = 12;
	if (window.innerWidth < 768) {
		left = 0;
	} else {
		var sidebar = document.querySelector(".desk-sidebar") || document.querySelector(".layout-side-section") || document.querySelector(".body-sidebar");
		if (sidebar) {
			var sr = sidebar.getBoundingClientRect();
			if (sr.width > 40 && sr.right > 0) { left = Math.round(sr.right + 12); }
		}
	}
	el.style.setProperty("--qa-left", left + "px");
};

QAgentChatInstance.prototype.botImg = function(cls, size) { var s = size || 36; return '<img class="' + cls + '" src="' + BOT_SRC + '" width="' + s + '" height="' + s + '" alt="" aria-hidden="true" decoding="async">'; };
QAgentChatInstance.prototype.speakerIcon = function() { return ICON_SPEAKER; };

QAgentChatInstance.prototype.loadVoice = function() {
	var self = this;
	function attach() {
		if (window.QAgentVoiceUI) {
			window.QAgentVoiceUI.attach(self);
			if (self.bootstrap) { window.QAgentVoiceUI.setWakeConfig(self.bootstrap.voice || {}); }
		}
	}
	function loadUi() {
		if (window.QAgentVoiceUI) { attach(); return; }
		var u = document.getElementById("qagent-voice-ui-js");
		if (u) { u.addEventListener("load", attach); return; }
		u = document.createElement("script");
		u.id = "qagent-voice-ui-js";
		u.src = "/assets/ai_quantumberg/js/q_agent_voice_ui.js?v=" + QAGENT_BUILD;
		u.addEventListener("load", attach);
		document.head.appendChild(u);
	}
	if (window.QAgentVoice) { loadUi(); return; }
	var v = document.getElementById("qagent-voice-js");
	if (v) { v.addEventListener("load", loadUi); return; }
	v = document.createElement("script");
	v.id = "qagent-voice-js";
	v.src = "/assets/ai_quantumberg/js/q_agent_voice.js?v=" + QAGENT_BUILD;
	v.addEventListener("load", loadUi);
	document.head.appendChild(v);
};

QAgentChatInstance.prototype.sendText = function(text, options) {
	var self = this;
	return new Promise(function(resolve, reject) {
		if (self.sending) { reject(new Error("busy")); return; }
		self._replyResolve = resolve;
		self._replyReject = reject;
		self._sendOpts = options || {};
		var input = $(self.root).find(".qagent-input");
		input.val(String(text == null ? "" : text));
		self.autoGrow();
		self.updateComposer();
		self.sendMessage();
	});
};

QAgentChatInstance.prototype.render = function() {
	var root = $(this.root);
	root.find(".qagent-skel").remove();
	var back = (this.mode === "page") ? '<a class="qagent-back-desk" href="/desk">' + ICON_BACK + '<span>Back to Desk</span></a>' : '';
	var side = this.hideSidebar ? "" : (
		'<aside class="qagent-side" id="qagent-side-' + this.uid + '">' +
		back +
		'<div class="qagent-side-head">' + this.botImg("qagent-logo", 32) + '<span>Q agent</span><button type="button" class="qagent-side-close" aria-label="Close chat list" title="Close chat list">' + ICON_CLOSE + '</button></div>' +
		'<button type="button" class="qagent-new qagent-new-chat">+ New chat</button>' +
		'<input type="text" class="qagent-search" placeholder="Search chats" autocomplete="off">' +
		'<ul class="qagent-list qagent-chat-list"></ul>' +
		'</aside>'
	);
	var deskBtn = (this.mode === "page") ? '<button type="button" class="qagent-iconbtn qagent-deskbtn" title="Go to" aria-label="Go to">' + ICON_GRID + '</button>' : '';
	var menuBtn = '<button type="button" class="qagent-iconbtn qagent-menu qagent-menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="qagent-side-' + this.uid + '">' + ICON_MENU + '</button>';
	var panelBtns = (this.mode === "panel" ? '<button type="button" class="qagent-iconbtn qagent-open-full" title="Open full page" aria-label="Open full page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg></button>' : '');
	if (this.mode === "panel" || this.mode === "popup") { panelBtns += '<button type="button" class="qagent-iconbtn qagent-close-panel" aria-label="Close" title="Close">' + ICON_CLOSE + '</button>'; }
	var html = '<div class="qagent-root' + (this.hideSidebar ? " qagent-nosidebar" : "") + '">' + side +
		'<section class="qagent-main">' +
		'<header class="qagent-head">' +
		deskBtn + menuBtn +
		this.botImg("qagent-head-avatar", 40) +
		'<div class="qagent-head-text"><strong>Q agent</strong><span class="qagent-status">Online &middot; uses your permissions</span></div>' +
		'<button type="button" class="qagent-iconbtn qagent-voice-hbtn qagent-voice-mode" aria-label="Voice mode" title="Voice mode">' + ICON_WAVE + '</button>' +
		'<button type="button" class="qagent-iconbtn qagent-voice-hbtn qagent-wake-btn" aria-label="Wake word" title="Wake phrase" aria-pressed="false">' + ICON_WAVE + '</button>' +
		'<button type="button" class="qagent-iconbtn qagent-voice-hbtn qagent-autoread" aria-label="Read replies aloud" title="Read replies aloud" aria-pressed="false">' + ICON_SPEAKER + '</button>' +
		'<button type="button" class="qagent-iconbtn qagent-more-btn" aria-label="More voice options" title="More" aria-expanded="false">' + ICON_DOTS + '</button>' +
		'<div class="qagent-more-menu" hidden><button type="button" class="qagent-more-item" data-more="voice">' + ICON_WAVE + '<span>Voice mode</span></button><button type="button" class="qagent-more-item" data-more="wake">' + ICON_WAVE + '<span>Wake: Off</span></button><button type="button" class="qagent-more-item" data-more="read">' + ICON_SPEAKER + '<span>Read replies aloud</span></button></div>' +
		'<span class="qagent-model" style="display:none"></span>' +
		'<button type="button" class="qagent-iconbtn qagent-copy-last" aria-label="Copy last answer" title="Copy last answer">' + ICON_COPY + '</button>' +
		panelBtns +
		'</header>' +
		'<div class="qagent-scroll-wrap">' +
		'<div class="qagent-scroll qagent-messages qagent-thread"></div>' +
		'<button type="button" class="qagent-jump" style="display:none" aria-label="Jump to latest" title="Jump to latest">' + ICON_DOWN + '</button>' +
		'</div>' +
		'<footer class="qagent-composer">' +
		'<div class="qagent-notice" style="display:none"></div>' +
		'<div class="qagent-attached qagent-attachments" style="display:none"></div>' +
		'<div class="qagent-box qagent-composer-row">' +
		'<button type="button" class="qagent-attach qagent-attach-btn" aria-label="Attach a file" title="Attach a file">' + ICON_PAPERCLIP + '</button>' +
		'<textarea class="qagent-input" rows="1" placeholder="Message Q agent"></textarea>' +
		'<button type="button" class="qagent-act qagent-btn-primary" aria-label="Send" title="Send" disabled aria-disabled="true">' + ICON_ARROW + '</button>' +
		'<button type="button" class="qagent-stop" style="display:none" aria-label="Stop" title="Stop"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg></button>' +
		'</div>' +
		'<p class="qagent-note">Q agent can make mistakes. Check important results.</p>' +
		'</footer></section>' +
		'<div class="qagent-backdrop"></div>' +
		'<div class="qagent-goto" role="dialog" aria-modal="true" aria-label="Go to">' +
		'<div class="qagent-goto-sheet">' +
		'<div class="qagent-goto-head"><strong id="qagent-goto-title-' + this.uid + '">Go to</strong><button type="button" class="qagent-goto-close" aria-label="Close Go to" title="Close">' + ICON_CLOSE + '</button></div>' +
		'<input type="text" class="qagent-goto-search" placeholder="Search pages" autocomplete="off">' +
		'<div class="qagent-goto-list"></div>' +
		'</div></div>' +
		'<div class="qagent-voice" hidden>' +
		'<div class="qagent-orb qagent-orb-idle">' + this.botImg("qagent-orb-bot", 112) + '<i></i><i></i><i></i></div>' +
		'<p class="qagent-voice-status"></p>' +
		'<p class="qagent-voice-text"></p>' +
		'<select class="qagent-voice-lang" aria-label="Voice language"></select>' +
		'<button type="button" class="qagent-voice-resume" hidden>Resume</button>' +
		'<button type="button" class="qagent-voice-end" aria-label="End voice mode" title="End voice mode">' + ICON_STOP + '</button>' +
		'<p class="qagent-voice-note">Voice uses your browser\'s speech service. Voices depend on your browser and computer.</p>' +
		'</div>' +
		'</div>' +
		'<input type="file" class="qagent-file-input" multiple accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.csv,.md,.xlsx" style="display:none">' +
		'<div class="qagent-pending qagent-cards"></div>';
	root.html(html);
	var rootEl = root[0]; if (rootEl) { rootEl.style.visibility = "visible"; }
};

QAgentChatInstance.prototype.bind = function() {
	var self = this;
	var r = $(this.root);
	var rootEl = qaRootEl(this);
	r.off(".qachat");
	r.on("click.qachat", ".qagent-new-chat, .qagent-new", function() { self.startDraft(); });
	r.on("click.qachat", ".qagent-menu-btn", function() { qaSetSideOpen(self, !self.isDrawerOpen()); });
	r.on("click.qachat", ".qagent-side-close", function() { qaSetSideOpen(self, false); });
	r.on("click.qachat", ".qagent-backdrop", function() { qaSetSideOpen(self, false); });
	r.on("click.qachat", ".qagent-open-full", function() { var id = self.currentChat ? self.currentChat.name : ""; window.open("/desk/q-agent" + (id ? "?chat=" + encodeURIComponent(id) : ""), "_blank"); });
	r.on("click.qachat", ".qagent-close-panel", function() { if (self.options.onClose) { self.options.onClose(); } });
	r.on("click.qachat", ".qagent-act", function() {
		if ($(this).hasClass("qagent-mic")) { if (window.QAgentVoiceUI) { window.QAgentVoiceUI.dictate(); } return; }
		self.sendMessage();
	});
	r.on("click.qachat", ".qagent-stop", function() {
		self._aborted = true;
		if (self._controller && self._controller.abort) { self._controller.abort(); }
		if (self._replyReject) { var rj = self._replyReject; self._replyReject = null; self._replyResolve = null; rj(new Error("aborted")); }
		self.sending = false;
		self.setSending(false);
	});
	r.on("click.qachat", ".qagent-copy-last", function() { self.copyLast(); });
	r.on("click.qachat", ".qagent-jump", function() { var s = r.find(".qagent-scroll")[0]; if (s) { s.scrollTop = s.scrollHeight; self.onScroll(); } });
	r.on("click.qachat", ".qagent-chat", function(ev) {
		if ($(ev.target).closest(".qagent-chat-del, .qagent-chat-rename, .qagent-chat-title, .qagent-chat-rename-input").length) { return; }
		var name = $(ev.currentTarget).attr("data-name"); if (name) { qaSetSideOpen(self, false); self.openChat(name); }
	});
	r.on("click.qachat", ".qagent-chat-title", function(ev) {
		ev.stopPropagation();
		var span = $(ev.currentTarget);
		if (self._titleTimer) { clearTimeout(self._titleTimer); self._titleTimer = null; }
		self._titleTimer = setTimeout(function() { self._titleTimer = null; var name = span.closest(".qagent-chat").attr("data-name"); if (name) { qaSetSideOpen(self, false); self.openChat(name); } }, 240);
	});
	r.on("dblclick.qachat", ".qagent-chat-title", function(ev) {
		ev.preventDefault(); ev.stopPropagation();
		if (self._titleTimer) { clearTimeout(self._titleTimer); self._titleTimer = null; }
		self.startRename($(ev.currentTarget).closest(".qagent-chat"));
	});
	r.on("click.qachat", ".qagent-chat-rename", function(ev) {
		ev.preventDefault(); ev.stopPropagation();
		self.startRename($(ev.currentTarget).closest(".qagent-chat"));
		return false;
	});
	r.on("click.qachat", ".qagent-chat-del", function(ev) { ev.stopPropagation(); var name = $(ev.currentTarget).attr("data-name"); if (name) { self.deleteChat(name); } return false; });
	r.on("input.qachat", ".qagent-search", function(ev) { self.filterChats($(ev.currentTarget).val() || ""); });
	r.on("click.qachat", ".qagent-confirm-action", function(ev) { self.confirmAction($(ev.currentTarget)); });
	r.on("click.qachat", ".qagent-cancel-action", function(ev) { self.cancelAction($(ev.currentTarget)); });
	r.on("input.qachat", ".qagent-typed-text", function(ev) { self.onTypedText($(ev.currentTarget)); });
	r.on("keydown.qachat", ".qagent-input", function(ev) { if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); self.sendMessage(); } });
	r.on("input.qachat", ".qagent-input", function() { self.autoGrow(); self.updateComposer(); });
	r.on("click.qachat", ".qagent-attach", function() { r.find(".qagent-file-input").click(); });
	r.on("change.qachat", ".qagent-file-input", function(ev) { self.addFiles(ev.target.files); ev.target.value = ""; });
	r.on("click.qachat", ".qagent-suggest", function(ev) { var t = $(ev.currentTarget).attr("data-text") || $(ev.currentTarget).text() || ""; r.find(".qagent-input").val(t); self.autoGrow(); self.updateComposer(); qaSetSideOpen(self, false); self.sendMessage(); });
	r.on("click.qachat", ".qagent-chip-remove", function(ev) { self.removeAttachment($(ev.currentTarget).attr("data-file")); return false; });
	r.on("paste.qachat", ".qagent-input", function(ev) {
		var ev0 = ev.originalEvent || ev; var clipboard = ev0.clipboardData; if (!clipboard) { return; } var images = []; var files = clipboard.files || [];
		for (var pi = 0; pi < (files.length || 0); pi++) { var pf = files[pi]; if (pf && String(pf.type || "").indexOf("image/") === 0) { images.push(qaRenameFile(pf, qaPastedImageName(pf))); } }
		if (!images.length && clipboard.items) { for (var pj = 0; pj < clipboard.items.length; pj++) { var item = clipboard.items[pj]; if (item && item.kind === "file" && String(item.type || "").indexOf("image/") === 0) { var itemFile = item.getAsFile(); if (itemFile) { images.push(qaRenameFile(itemFile, qaPastedImageName(itemFile))); } } } }
		if (!images.length) { return; } ev.preventDefault(); self.addFiles(images);
	});
	r.on("click.qachat", ".qagent-act-copy", function(ev) { self.copyText($(ev.currentTarget).attr("data-copy") || ""); });
	r.on("click.qachat", ".qagent-act-download", function(ev) { ev.stopPropagation(); self.openDownload(ev.currentTarget); });
	r.on("click.qachat", ".qagent-dl-item", function(ev) {
		ev.stopPropagation();
		var fmt = $(ev.currentTarget).attr("data-fmt") || "";
		var wrap = $(ev.currentTarget).closest(".qagent-dl-wrap");
		var index = parseInt(wrap.find(".qagent-act-download").attr("data-index") || "-1", 10);
		if (fmt && index >= 0) { self.exportMessage(index, fmt, ev.currentTarget); }
	});
	r.on("click.qachat", ".qagent-dl-backdrop", function(ev) { ev.stopPropagation(); self.closeDownloads(); });
	r.on("click.qachat", ".qagent-file-dl", function(ev) { var id = $(ev.currentTarget).attr("data-file") || ""; self.downloadFile(id, ""); });
	r.on("keydown.qachat", ".qagent-dl-menu", function(ev) {
		var items = $(ev.currentTarget).find(".qagent-dl-item");
		if (!items.length) { return; }
		var cur = items.index(ev.target);
		if (ev.key === "ArrowDown") { ev.preventDefault(); items.eq((cur + 1 + items.length) % items.length).focus(); }
		else if (ev.key === "ArrowUp") { ev.preventDefault(); items.eq((cur - 1 + items.length) % items.length).focus(); }
		else if (ev.key === "Escape") { ev.preventDefault(); var b = $(ev.currentTarget).closest(".qagent-dl-wrap").find(".qagent-act-download"); self.closeDownloads(); b.focus(); }
	});
	r.on("click.qachat", ".qagent-deskbtn", function() { self.openGoto(); });
	r.on("click.qachat", ".qagent-goto-close", function() { self.closeGoto(); });
	r.on("click.qachat", ".qagent-goto", function(ev) { if (ev.target === ev.currentTarget) { self.closeGoto(); } });
	r.on("input.qachat", ".qagent-goto-search", function(ev) { self.filterGoto($(ev.currentTarget).val() || ""); });
	r.on("click.qachat", ".qagent-goto-row", function(ev) { var href = $(ev.currentTarget).attr("data-href") || ""; self.navigate(href); });
	var composer = r.find(".qagent-composer");
	composer.on("dragover.qachat", function(ev) { ev.preventDefault(); });
	composer.on("dragenter.qachat", function(ev) { ev.preventDefault(); });
	composer.on("drop.qachat", function(ev) { ev.preventDefault(); var ev0 = ev.originalEvent || ev; self.addFiles(ev0.dataTransfer ? ev0.dataTransfer.files : []); });
	var scroll = r.find(".qagent-scroll");
	scroll.on("scroll", function() { self.onScroll(); });

	$(document).off("keydown.qadrawer" + this.uid).on("keydown.qadrawer" + this.uid, function(ev) {
		if (ev.key !== "Escape") { return; }
		if ($(ev.target).closest(".qagent-dl-menu").length || r.find(".qagent-dl-menu:not([hidden])").length) { ev.preventDefault(); self.closeDownloads(); return; }
		if (window.QAgentVoiceUI && window.QAgentVoiceUI.esc()) { ev.preventDefault(); return; }
		if (self.isGotoOpen()) { ev.preventDefault(); self.closeGoto(); return; }
		if (self.isDrawerOpen()) { ev.preventDefault(); qaSetSideOpen(self, false); }
	});
	$(document).off("click.qadl" + this.uid).on("click.qadl" + this.uid, function(ev) {
		if (!$(ev.target).closest(".qagent-dl-wrap, .qagent-dl-backdrop").length) { self.closeDownloads(); }
	});

	var onResize = function() {
		if (!qaDrawerLayout(self)) { qaSetSideOpen(self, false); }
		else { qaApplyDrawerState(self, qaRootEl(self) ? qaRootEl(self).classList.contains("is-side-open") : false); }
	};
	window.addEventListener("resize", onResize);
	window.addEventListener("orientationchange", onResize);

	if (rootEl) {
		var asideEl = rootEl.querySelector(".qagent-side");
		if (asideEl) {
			var sx = 0;
			var sy = 0;
			var st = false;
			asideEl.addEventListener("touchstart", function(ev) {
				if (!ev.touches || !ev.touches.length) { return; }
				st = true;
				sx = ev.touches[0].clientX;
				sy = ev.touches[0].clientY;
			}, { passive: true });
			asideEl.addEventListener("touchend", function(ev) {
				if (!st) { return; }
				st = false;
				var t = ev.changedTouches && ev.changedTouches[0];
				if (!t) { return; }
				var dx = t.clientX - sx;
				var dy = t.clientY - sy;
				if (dx <= -60 && Math.abs(dy) <= 40) { qaSetSideOpen(self, false); }
			}, { passive: true });
		}
	}
};

QAgentChatInstance.prototype.isDrawerOpen = function() { var rootEl = qaRootEl(this); return !!(rootEl && rootEl.classList.contains("is-side-open")); };
QAgentChatInstance.prototype.isDrawerLayout = function() { return qaDrawerLayout(this); };
QAgentChatInstance.prototype.openDrawer = function() { qaSetSideOpen(this, true); };
QAgentChatInstance.prototype.closeDrawer = function() { qaSetSideOpen(this, false); };
QAgentChatInstance.prototype.setSideOpen = function(open) { qaSetSideOpen(this, !!open); };

QAgentChatInstance.prototype.onScroll = function() {
	var s = $(this.root).find(".qagent-scroll")[0];
	if (!s) { return; }
	var near = (s.scrollHeight - s.scrollTop - s.clientHeight) < 80;
	$(this.root).find(".qagent-jump").toggle(!near);
};

QAgentChatInstance.prototype.filterChats = function(q) {
	q = (q || "").toLowerCase();
	var items = $(this.root).find(".qagent-chat");
	for (var i = 0; i < items.length; i++) { var t = (items.eq(i).find(".qagent-chat-title").text() || "").toLowerCase(); items.eq(i).toggle(t.indexOf(q) >= 0); }
};

QAgentChatInstance.prototype.loadBootstrap = function(cb) { var self = this; this.api("ai_quantumberg.api.get_bootstrap", {}, function(r) {
		self.bootstrap = r.message || {};
		self.renderModel();
		if (window.QAgentVoiceUI && window.QAgentVoiceUI.setWakeConfig) {
			window.QAgentVoiceUI.setWakeConfig(self.bootstrap.voice || {});
		}
		if (cb) { cb(); }
	}, function() { self.bootstrap = {}; if (cb) { cb(); } }); };

QAgentChatInstance.prototype.renderModel = function() {
	var chip = $(this.root).find(".qagent-model");
	var provider = (this.bootstrap && (this.bootstrap.provider || "")) || "";
	var model = (this.bootstrap && (this.bootstrap.model || "")) || "";
	if (!provider && !model) { chip.hide(); return; }
	chip.text((provider ? provider + " " : "") + model).removeAttr("style");
};

QAgentChatInstance.prototype.loadChats = function(cb) { var self = this; this.api("ai_quantumberg.api.list_chats", {}, function(r) { var msg = r.message || {}; self.chats = msg.chats || []; self.renderChatList(); if (cb) { cb(); } }, function() { if (cb) { cb(); } }); };

QAgentChatInstance.prototype.renderChatList = function() {
	var r = $(this.root).find(".qagent-chat-list");
	if (!r.length) { return; }
	var html = "";
	for (var i = 0; i < this.chats.length; i++) {
		var c = this.chats[i];
		var active = this.currentChat && this.currentChat.name === c.name ? " is-active" : "";
		html += '<li class="qagent-chat' + active + '" data-name="' + this.escape(c.name) + '">';
		html += '<span class="qagent-chat-title">' + this.escape(c.title || "New chat") + '</span>';
		html += '<span class="qagent-chat-time">' + this.escape(this.relTime(c.modified)) + '</span>';
		html += '<button type="button" class="qagent-chat-rename" data-name="' + this.escape(c.name) + '" title="Rename chat" aria-label="Rename chat">' + ICON_EDIT + '</button>';
		html += '<button type="button" class="qagent-chat-del" data-name="' + this.escape(c.name) + '" title="Delete chat" aria-label="Delete chat">' + ICON_TRASH + '</button>';
		html += '</li>';
	}
	r.html(html);
};

QAgentChatInstance.prototype.relTime = function(s) { if (!s) { return ""; } var d = new Date(s); if (isNaN(d.getTime())) { return ""; } var diff = (Date.now() - d.getTime()) / 1000; if (diff < 60) { return "now"; } if (diff < 3600) { return Math.floor(diff / 60) + "m"; } if (diff < 86400) { return Math.floor(diff / 3600) + "h"; } return Math.floor(diff / 86400) + "d"; };

QAgentChatInstance.prototype.showWelcome = function() {
	var name = (this.bootstrap && (this.bootstrap.full_name || "")) || "";
	var first = name ? name.split(" ")[0] : "";
	var greeting = first ? ("Hi " + this.escape(first) + ", I'm Q agent") : "Hi there, I'm Q agent";
	var chips = ["How many apps are installed?", "Open Website Settings", "Show open Sales Orders", "Create a new Item", "Summarise this record", "Show users and roles"];
	var html = '<div class="qagent-hero"><img class="qagent-hero-bot" src="' + BOT_SRC + '" width="112" height="112" alt="" aria-hidden="true" decoding="async">';
	html += '<h2 class="qagent-hero-title">' + greeting + '</h2>';
	html += '<p>Ask about any record in any app, create records, or enter marks from an answer sheet. Actions always need your confirmation.</p>';
	html += '<div class="qagent-chips">';
	for (var i = 0; i < chips.length; i++) { html += '<button type="button" class="qagent-chip qagent-suggest" data-text="' + this.escape(chips[i]) + '">' + this.escape(chips[i]) + '</button>'; }
	html += '</div><div class="qagent-hint">' + (this.mode === "popup" ? "Press Alt+Q to open or close Q agent" : "Press Alt+Q anywhere in the Desk") + '</div></div>';
	$(this.root).find(".qagent-scroll").html(html);
	$(this.root).find(".qagent-chat-title, .qagent-head-text strong").text("Q agent");
	var s = $(this.root).find(".qagent-scroll")[0];
	if (s) { s.scrollTop = 0; }
	this.onScroll();
};

QAgentChatInstance.prototype.openChat = function(name) {
	var self = this;
	qaSetSideOpen(this, false);
	this.api("ai_quantumberg.api.get_chat", { name: name }, function(r) {
		var msg = r.message || {};
		self.currentChat = msg.chat || null;
		self.messages = msg.messages || [];
		self.pending = msg.pending_action || [];
		self.renderMessages();
		self.renderPending();
		self.renderChatList();
		$(self.root).find(".qagent-head-text strong").text(self.currentChat ? (self.currentChat.title || "Q agent") : "Q agent");
	}, function() { self.showNotice("Could not open chat.", true); });
};

QAgentChatInstance.prototype.startDraft = function() {
	qaSetSideOpen(this, false);
	if (this._sendTimer) { clearTimeout(this._sendTimer); this._sendTimer = null; }
	if (this._controller && this._controller.abort) { this._controller.abort(); }
	if (this._replyReject) { var rj = this._replyReject; this._replyReject = null; this._replyResolve = null; rj(new Error("aborted")); }
	this._aborted = true;
	this.sending = false;
	this.currentChat = null;
	this.messages = [];
	this.pending = [];
	this.attachments = [];
	this.lastText = "";
	$(this.root).find(".qagent-input").val("");
	if (this.autoGrow) { this.autoGrow(); }
	this.renderAttachments();
	this.renderPending();
	this.showWelcome();
	this.renderChatList();
	this.updateComposer();
};

QAgentChatInstance.prototype.createChat = function(cb) {
	var self = this;
	this.api("ai_quantumberg.api.create_chat", {}, function(r) {
		var msg = (r && r.message) ? r.message : {};
		self.currentChat = msg.chat || null; self.messages = []; self.pending = []; self.attachments = [];
		self.renderAttachments(); self.renderPending(); self.showWelcome(); self.loadChats();
		if (cb) { cb(self.currentChat); }
	}, function() { self.showNotice("Could not create chat.", true); if (cb) { cb(null); } });
};

QAgentChatInstance.prototype.deleteChat = function(name) {
	var self = this;
	this.api("ai_quantumberg.api.delete_chat", { name: name }, function() {
		var wasActive = !!(self.currentChat && self.currentChat.name === name);
		if (wasActive) {
			self.currentChat = null;
			self.messages = [];
			self.pending = [];
			self.attachments = [];
			self.renderAttachments();
			self.renderPending();
			self.showWelcome();
		}
		self.loadChats();
	}, function() {});
};

QAgentChatInstance.prototype.startRename = function(row) {
	var self = this;
	var li = $(row).closest(".qagent-chat");
	if (!li.length) { return; }
	var span = li.find(".qagent-chat-title");
	if (!span.length) { return; }
	var old = span.text() || "";
	var input = $('<input type="text" class="qagent-chat-rename-input" maxlength="80" autocomplete="off">');
	input.val(old);
	input.data("renameOld", old);
	span.replaceWith(input);
	input.on("click.qachat", function(ev) { ev.stopPropagation(); });
	input.on("keydown.qachat", function(ev) {
		ev.stopPropagation();
		if (ev.key === "Enter") { ev.preventDefault(); self.finishRename(input); }
		else if (ev.key === "Escape") { ev.preventDefault(); self.cancelRename(input, old); }
	});
	input.on("blur.qachat", function() { self.finishRename(input); });
	input[0].focus();
	input[0].select();
};

QAgentChatInstance.prototype.cancelRename = function(input, old) {
	if (!input || !input.length) { return; }
	input.data("renameDone", true);
	var span = $('<span class="qagent-chat-title"></span>');
	span.text(old || "");
	input.replaceWith(span);
};

QAgentChatInstance.prototype.renameErrorText = function(source) {
	var text = "";
	if (!source) { return ""; }
	if (typeof source === "string") { text = source; }
	else if (typeof source.error === "string") { text = source.error; }
	else if (source.responseJSON && source.responseJSON.exception) { text = source.responseJSON.exception; }
	else if (source.responseJSON && source.responseJSON.exc_type) { text = source.responseJSON.exc_type; }
	else if (typeof source.responseText === "string") { text = source.responseText; }
	else if (typeof source.message === "string") { text = source.message; }
	text = String(text || "").replace(/^frappe\.exceptions\.[A-Za-z0-9_]+:\s*/, "");
	text = text.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
	if (text.charAt(0) === "<" || text.indexOf("Traceback (most recent call last)") === 0) { text = ""; }
	if (text.length > 120) { text = text.slice(0, 120); }
	return text;
};

QAgentChatInstance.prototype.failRename = function(input, old, reason) {
	if (input && input.length) {
		input.data("renameDone", true);
		var span = $('<span class="qagent-chat-title"></span>');
		span.text(old || "");
		input.replaceWith(span);
	}
	var msg = "Could not rename the chat.";
	if (reason) { msg = msg + ": " + reason; }
	this.showNotice(msg, true);
};

QAgentChatInstance.prototype.finishRename = function(input) {
	var self = this;
	if (!input || !input.length || input.data("renameDone")) { return; }
	input.data("renameDone", true);
	var li = input.closest(".qagent-chat");
	var name = li.attr("data-name") || "";
	var old = input.data("renameOld") || "";
	var title = String(input.val() || "").replace(/^\s+|\s+$/g, "").slice(0, 80);
	if (!title) { this.cancelRename(input, old); return; }
	this.api("ai_quantumberg.chat_rename.rename_chat", { name: name, title: title }, function(r) {
		var msg = (r && r.message) ? r.message : {};
		if (msg && msg.ok === false) { self.failRename(input, old, self.renameErrorText(msg)); return; }
		var newTitle = String(msg.title || title);
		for (var i = 0; i < self.chats.length; i++) { if (self.chats[i].name === name) { self.chats[i].title = newTitle; } }
		if (self.currentChat && self.currentChat.name === name) { self.currentChat.title = newTitle; $(self.root).find(".qagent-head-text strong").text(newTitle); }
		self.renderChatList();
	}, function(xhr) {
		self.failRename(input, old, self.renameErrorText(xhr));
	});
};

QAgentChatInstance.prototype.renderMessages = function() {
	var r = $(this.root).find(".qagent-scroll");
	var html = "";
	if (!this.messages.length && !this.sending) { this.showWelcome(); return; }
	for (var i = 0; i < this.messages.length; i++) {
		var m = this.messages[i];
		if (m.role === "tool") { continue; }
		if (m.role === "user") {
			var userAttachments = m.attachments || []; var attachmentHtml = userAttachments.length ? '<div class="qagent-msg-attachments">' + this.renderAttachmentList(userAttachments, false) + '</div>' : "";
			html += '<div class="qagent-msg qagent-msg-user"><div class="qagent-col">' + attachmentHtml + '<div class="qagent-bubble">' + qaLinkify(this.escape(m.content || "")) + '</div><div class="qagent-meta">' + this.escape(this.msgTime(m)) + '</div></div></div>';
		} else if (m.role === "assistant") {
			var content = m.content || "";
			var tcalls = m.tool_calls || [];
			var hasText = content && String(content).replace(/\s+/g, "") !== "";
			if (!hasText && tcalls.length && i + 1 < this.messages.length) {
				var j = i + 1;
				var next = null;
				while (j < this.messages.length) {
					if (this.messages[j].role === "assistant") { next = this.messages[j]; break; }
					if (this.messages[j].role === "tool") { j++; continue; }
					break;
				}
				if (next) {
					if (!next._merged_tool_calls) { next._merged_tool_calls = []; }
					for (var mi = 0; mi < tcalls.length; mi++) { next._merged_tool_calls.push(tcalls[mi]); }
					continue;
				}
			}
			var showCalls = tcalls;
			if (m._merged_tool_calls && m._merged_tool_calls.length) { showCalls = m._merged_tool_calls.concat(tcalls); }
			var chips = "";
			for (var ti = 0; ti < showCalls.length; ti++) { chips += '<span class="qagent-step">' + this.escape(toolPhrase(showCalls[ti])) + '</span>'; }
			var mfiles = m.files || [];
			var hasFiles = mfiles.length > 0;
			if (!hasText && !chips && !hasFiles) { continue; }
			var body = hasText ? qaMarkdown(content) : "";
			var actions = "";
			if (hasText) {
				var readBtn = (window.QAgentVoiceUI && window.QAgentVoiceUI.canSpeak()) ? '<button type="button" class="qagent-act-read qagent-msg-action" data-read="' + i + '" title="Read aloud" aria-label="Read aloud">' + ICON_SPEAKER + '</button>' : '';
				var canTable = qaHasTable(content);
				var dlItems = '<button type="button" class="qagent-dl-item" role="menuitem" data-fmt="pdf">PDF</button>' +
					'<button type="button" class="qagent-dl-item" role="menuitem" data-fmt="docx">Word (.docx)</button>' +
					'<button type="button" class="qagent-dl-item" role="menuitem" data-fmt="md">Markdown (.md)</button>' +
					'<button type="button" class="qagent-dl-item" role="menuitem" data-fmt="txt">Text (.txt)</button>' +
					(canTable ? '<button type="button" class="qagent-dl-item" role="menuitem" data-fmt="xlsx">Excel (.xlsx)</button><button type="button" class="qagent-dl-item" role="menuitem" data-fmt="csv">CSV (.csv)</button>' : '');
				var dlBtn = '<div class="qagent-dl-wrap"><button type="button" class="qagent-act-download qagent-msg-action" data-index="' + i + '" title="Download" aria-label="Download" aria-haspopup="menu" aria-expanded="false">' + ICON_DL + '</button><div class="qagent-dl-menu" hidden role="menu">' + dlItems + '</div></div>';
				actions = '<div class="qagent-msg-actions"><button type="button" class="qagent-act-copy qagent-msg-action" data-copy="' + this.escape(content) + '" title="Copy" aria-label="Copy">' + ICON_COPY + '</button>' + readBtn + dlBtn + '</div>';
			}
			var filesHtml = hasFiles ? '<div class="qagent-files">' + this.renderFileCards(mfiles) + '</div>' : "";
			html += '<div class="qagent-msg qagent-msg-bot qagent-msg-assistant">' + this.botImg("qagent-avatar", 36) + '<div class="qagent-col">' + (chips ? '<div class="qagent-steps">' + chips + '</div>' : '') + (body ? '<div class="qagent-bubble qagent-markdown">' + body + '</div>' : '') + actions + filesHtml + '<div class="qagent-meta">' + this.escape(this.msgTime(m)) + '</div></div></div>';
		}
	}
	if (this.sending) { html += '<div class="qagent-msg qagent-msg-bot qagent-msg-typing">' + this.botImg("qagent-avatar", 36) + '<div class="qagent-col"><div class="qagent-bubble"><span class="qagent-typing"><i></i><i></i><i></i></span><span class="qagent-status-text">' + this.escape(this.statusText()) + '</span></div></div></div>'; }
	r.html(html);
	this.bindCodeCopy();
	var s = r[0]; if (s) { s.scrollTop = s.scrollHeight; }
	this.onScroll();
};

QAgentChatInstance.prototype.fileSize = function(n) {
	var v = parseInt(n, 10) || 0;
	if (v < 1024) { return v + " B"; }
	if (v < 1024 * 1024) { return Math.round(v / 1024) + " KB"; }
	return Math.round(v / (1024 * 1024) * 10) / 10 + " MB";
};
QAgentChatInstance.prototype.renderFileCards = function(files) {
	var html = "";
	for (var i = 0; i < files.length; i++) {
		var f = files[i] || {};
		var name = String(f.name || "file");
		var fmt = String(f.fmt || "").toUpperCase();
		var typeLabel = fmt || (name.split(".").pop() || "").toUpperCase();
		html += '<div class="qagent-file-card">' +
			'<span class="qagent-file-ico">' + this.escape(typeLabel.slice(0, 4)) + '</span>' +
			'<span class="qagent-file-info"><span class="qagent-file-name" title="' + this.escape(name) + '">' + this.escape(name) + '</span><span class="qagent-file-meta">' + this.escape(typeLabel) + ' · ' + this.escape(this.fileSize(f.size)) + '</span></span>' +
			'<button type="button" class="qagent-file-dl" data-file="' + this.escape(f.id || "") + '" aria-label="Download">Download</button></div>';
	}
	return html;
};
QAgentChatInstance.prototype.closeDownloads = function() {
	var r = $(this.root);
	r.find(".qagent-dl-menu").attr("hidden", "hidden");
	r.find(".qagent-act-download").attr("aria-expanded", "false");
	var bd = r.find(".qagent-dl-backdrop");
	if (bd.length) { bd.remove(); }
};
QAgentChatInstance.prototype.openDownload = function(btn) {
	var self = this;
	var r = $(this.root);
	var wrap = $(btn).closest(".qagent-dl-wrap");
	var menu = wrap.find(".qagent-dl-menu");
	var opening = menu.attr("hidden") === "hidden" || menu.attr("hidden") === "";
	if (self.closeDownloads(), opening) {
		menu.removeAttr("hidden");
		$(btn).attr("aria-expanded", "true");
		if ((window.innerWidth || 0) < 768) {
			var backdrop = $('<div class="qagent-dl-backdrop"></div>');
			r.find(".qagent-root").append(backdrop);
		}
		var first = menu.find(".qagent-dl-item")[0];
		if (first) { first.focus(); }
	}
};
QAgentChatInstance.prototype.exportMessage = function(index, fmt, btn) {
	var self = this;
	if (!this.currentChat) { return; }
	var item = $(btn);
	item.addClass("is-loading").attr("disabled", "disabled").attr("aria-busy", "true");
	var clear = function() { item.removeClass("is-loading").removeAttr("disabled").removeAttr("aria-busy"); };
	self.api("ai_quantumberg.api.export_message", { chat: this.currentChat.name, index: index, fmt: fmt }, function(res) {
		var msg = (res && res.message) ? res.message : null;
		clear();
		if (!msg || !msg.ok) {
			var label = msg && msg.error ? msg.error : "That download is not available. Please try again.";
			if (fmt === 'pdf' && !(msg && msg.error)) { label = "PDF export is not available on this server. Try Word."; }
			self.showNotice(label, true);
			return;
		}
		var id = msg.id || msg.file || (msg.file && msg.file.id) || "";
		self.closeDownloads();
		if (id) { self.downloadFile(id, msg.name || ""); }
	}, function() {
		clear();
		if (fmt === 'pdf') { self.showNotice("PDF export is not available on this server. Try Word.", true); }
		else { self.showNotice("That download is not available. Please try again.", true); }
	});
};
QAgentChatInstance.prototype.downloadFile = function(fileId, name) {
	if (!fileId) { return; }
	var a = document.createElement("a");
	a.href = "/api/method/ai_quantumberg.api.download_file?file=" + encodeURIComponent(fileId);
	a.download = name || "";
	a.hidden = true;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
};

QAgentChatInstance.prototype.msgTime = function(m) { return ""; };
QAgentChatInstance.prototype.statusText = function() { return "Thinking..."; };

QAgentChatInstance.prototype.bindCodeCopy = function() {
	var r = $(this.root);
	var btns = r.find(".qagent-code-copy");
	for (var i = 0; i < btns.length; i++) { (function(btn) { $(btn).on("click", function() { var code = $(btn).parent().find("code").text(); if (navigator.clipboard) { navigator.clipboard.writeText(code); } }); })(btns[i]); }
};

QAgentChatInstance.prototype.copyText = function(text) { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(String(text == null ? "" : text)); } };

QAgentChatInstance.prototype.updateComposer = function() {
	var r = $(this.root);
	var act = r.find(".qagent-act");
	var stop = r.find(".qagent-stop");
	if (!act.length) { return; }
	if (this.sending) {
		act.hide();
		stop.css("display", "inline-flex");
		return;
	}
	stop.hide();
	act.show();
	var text = (r.find(".qagent-input").val() || "").replace(/\s+/g, "");
	var has = text.length > 0 || this.attachments.length > 0;
	if (!has && window.QAgentVoiceUI && window.QAgentVoiceUI.canListen()) {
		act.addClass("qagent-mic").removeClass("qagent-btn-primary");
		act.removeAttr("disabled").attr("aria-disabled", "false").attr("aria-label", "Dictate").attr("title", "Dictate").html(ICON_MIC);
		return;
	}
	act.removeClass("qagent-mic").addClass("qagent-btn-primary");
	act.attr("aria-label", "Send").attr("title", "Send").html(ICON_ARROW);
	if (has) { act.removeAttr("disabled"); act.attr("aria-disabled", "false"); }
	else { act.attr("disabled", "disabled"); act.attr("aria-disabled", "true"); }
};

QAgentChatInstance.prototype.setSending = function(val) {
	this.sending = val;
	if (this._sendTimer) { clearTimeout(this._sendTimer); this._sendTimer = null; }
	this.updateComposer();
	this.renderMessages();
};

QAgentChatInstance.prototype.sendMessage = function(retryText) {
	var self = this;
	if (this.sending) { return; }
	var sendOpts = this._sendOpts || {};
	this._sendOpts = null;
	var failVoice = function() {
		if (self._replyReject) { var rj = self._replyReject; self._replyReject = null; self._replyResolve = null; rj(new Error("failed")); }
	};
	var r = $(this.root);
	var input = r.find(".qagent-input");
	var text = (input.val() || "").replace(/^\s+|\s+$/g, "");
	if (!text && retryText) { text = String(retryText); }
	var hasFiles = this.attachments.length > 0 || (this._uploadsPending || 0) > 0 || this.uploadingCount > 0;
	if (!text && !hasFiles) { return; }
	if (this.uploadingCount > 0 || (this._uploadsPending || 0) > 0) { this.showNotice("Please wait for files to finish uploading.", true); return; }
	var outgoing = this.attachments.slice(0);
	if (!text && outgoing.length) { text = "Please read the attached file"; }
	this.attachments = [];
	this.renderAttachments();
	var restoreFiles = function() { if (!outgoing.length) { return; } self.attachments = outgoing; self.renderAttachments(); };
	var doSend = function(chatName) {
		self.lastText = text;
		self.messages.push({ role: "user", content: text, attachments: outgoing });
		input.val("");
		self.autoGrow();
		qaSetSideOpen(self, false);
		self.setSending(true);
		var done = false;
		self._aborted = false;
		self._sendTimer = setTimeout(function() {
			if (done) { return; }
			done = true;
			self._sendTimer = null;
			self.setSending(false);
			restoreFiles();
			failVoice();
			self.showErrorInline("The request took too long. Please try again.", function() { self.sendMessage(text); });
		}, 90000);
		var sendVoice = sendOpts.voice ? 1 : 0;
		var sendLang = sendOpts.lang || "";
		if (sendVoice && window.QAgentVoice) { sendLang = window.QAgentVoice.getLang(); }
		self.api("ai_quantumberg.api.send_message", { name: chatName, message: text, attachments: JSON.stringify(outgoing), context: JSON.stringify(self.getContext()), voice: sendVoice, lang: sendLang }, function(res) {
			if (done) { return; }
			if (self._aborted) { return; }
			done = true;
			if (self._sendTimer) { clearTimeout(self._sendTimer); self._sendTimer = null; }
			self.setSending(false);
			var msg = (res && res.message) ? res.message : null;
			if (!msg || typeof msg !== "object") { restoreFiles(); failVoice(); self.showErrorInline("Unexpected reply. Please try again.", function() { self.sendMessage(text); }); return; }
			if (msg.ok) {
				self.messages = msg.messages || self.messages;
				self.pending = msg.pending_action || [];
				self.attachments = [];
				self.renderAttachments();
				self.renderMessages();
				self.renderPending();
				self.loadChats();
				self.updateComposer();
				input.focus();
				var lastText = "";
				for (var mi = self.messages.length - 1; mi >= 0; mi--) {
					if (self.messages[mi].role === "assistant" && String(self.messages[mi].content || "").replace(/\s+/g, "") !== "") { lastText = self.messages[mi].content; break; }
				}
				if (msg.open_page && msg.open_page.href) {
					self.navigate(msg.open_page.href);
				}
				var hasConfirm = (self.pending && self.pending.length) ? true : false;
				if (self._replyResolve) {
					var rs = self._replyResolve;
					self._replyResolve = null;
					self._replyReject = null;
					rs({ text: lastText, hasConfirm: hasConfirm });
				} else if (window.QAgentVoiceUI) {
					window.QAgentVoiceUI.reply(self, lastText);
				}
			}
			else { restoreFiles(); failVoice(); self.showErrorInline(msg.error || "Something went wrong.", function() { self.sendMessage(text); }); input.focus(); }
		}, function() {
			if (done) { return; }
			if (self._aborted) { return; }
			done = true;
			if (self._sendTimer) { clearTimeout(self._sendTimer); self._sendTimer = null; }
			self.setSending(false);
			restoreFiles();
			failVoice();
			self.showErrorInline("Something went wrong. Please try again.", function() { self.sendMessage(text); });
			input.focus();
		});
	};
	if (!this.currentChat) {
		this.createChat(function(chat) {
			if (chat && chat.name) { self.currentChat = chat; doSend(chat.name); }
			else { restoreFiles(); failVoice(); self.showErrorInline("Could not start chat. Please try again.", function() { self.sendMessage(text); }); }
		});
	} else { doSend(this.currentChat.name); }
};

QAgentChatInstance.prototype.getContext = function() {
	if (this.options.contextProvider) { var c = this.options.contextProvider(); if (c) { return c; } }
	var ctx = { route: "" };
	if (window.frappe && frappe.get_route) { var rt = frappe.get_route(); if (rt && rt.length) { ctx.route = rt.join("/"); if (rt[0] === "Form") { ctx.doctype = rt[1]; ctx.docname = rt[2] || ctx.docname; } else if (rt[0] === "List") { ctx.doctype = rt[1]; } else if (rt[0] === "query-report" || rt[0] === "report") { ctx.report_name = rt[1]; } } }
	if (window.cur_frm && cur_frm.doc) { ctx.doctype = cur_frm.doc.doctype || ""; ctx.docname = cur_frm.doc.name || ""; }
	return ctx;
};

QAgentChatInstance.prototype.showErrorInline = function(msg, retryFn) {
	var self = this; var list = $(this.root).find(".qagent-scroll");
	var html = '<div class="qagent-msg qagent-msg-bot qagent-msg-error">' + this.botImg("qagent-avatar", 36) + '<div class="qagent-col"><div class="qagent-bubble"><span class="qagent-error-icon">!</span> ' + this.escape(msg || "Something went wrong.") + '</div>' + (retryFn ? '<button type="button" class="qagent-retry">Retry</button>' : '') + '</div></div>';
	list.append(html);
	if (retryFn) { list.find(".qagent-msg-error .qagent-retry").last().on("click", function() { $(this).closest(".qagent-msg-error").remove(); retryFn(); }); }
	var s = list[0]; if (s) { s.scrollTop = s.scrollHeight; }
	this.onScroll();
};

QAgentChatInstance.prototype.showNotice = function(msg, isError) { var n = $(this.root).find(".qagent-notice"); n.text(msg).toggleClass("qagent-notice-error", !!isError).show(); };

QAgentChatInstance.prototype.renderPending = function() {
	var pending = this.pending || [];
	var html = "";
	for (var i = 0; i < pending.length; i++) { html += this.renderConfirmCard(pending[i]); }
	$(this.root).find(".qagent-pending").html(html);
};

QAgentChatInstance.prototype.renderConfirmCard = function(p) {
	var op = (p.operation || "");
	var titles = { create: "Create", update: "Update", delete: "Delete", submit: "Submit", cancel: "Cancel", bulk_update: "Bulk update", bulk_create: "Bulk create" };
	var cls = { create: "qagent-card-create", update: "qagent-card-update", delete: "qagent-card-delete", submit: "qagent-card-submit", cancel: "qagent-card-cancel", bulk_update: "qagent-card-update", bulk_create: "qagent-card-create" }[op] || "qagent-card-update";
	var html = '<div class="qagent-card ' + cls + '" data-action="' + this.escape(p.id || "") + '">';
	html += '<div class="qagent-card-head">' + this.escape(titles[op] || op) + ' &middot; ' + this.escape(p.doctype || "") + '</div><div class="qagent-card-body">';
	if (p.docname) { html += '<div><strong>Name:</strong> ' + this.escape(p.docname) + '</div>'; }
	if (p.summary) { html += '<div>' + this.escape(p.summary) + '</div>'; }
	if (p.duplicate) { html += '<div class="qagent-confirm-warn">already exists: ' + this.escape(p.duplicate) + '</div>'; }
	html += '<div class="qagent-confirm-note">No changes have been made yet. Press Confirm to run this action.</div></div>';
	var needsTyped = (op === "delete" || op === "cancel" || op === "bulk_update");
	var required = this.escape(p.required_text || "");
	html += '<div class="qagent-card-actions">';
	if (needsTyped) { html += '<input type="text" class="qagent-typed-text" data-required="' + required + '" placeholder="Type ' + required + '" autocomplete="off">'; }
	html += '<button type="button" class="qagent-btn qagent-cancel-action" data-action="' + this.escape(p.id || "") + '">Cancel</button>';
	html += '<button type="button" class="qagent-btn qagent-btn-primary qagent-confirm-action" data-action="' + this.escape(p.id || "") + '"' + (needsTyped ? " disabled" : "") + '>Confirm</button></div></div>';
	return html;
};

QAgentChatInstance.prototype.onTypedText = function(input) {
	var card = input.closest(".qagent-card");
	var required = input.attr("data-required") || "";
	var btn = card.find(".qagent-confirm-action");
	var typed = (input.val() || "").replace(/^\s+|\s+$/g, "");
	if (typed === required && required) { btn.removeAttr("disabled"); } else if (card.find(".qagent-typed-text").length) { btn.attr("disabled", "disabled"); }
};

QAgentChatInstance.prototype.confirmAction = function(btn) {
	var self = this; var actionId = btn.attr("data-action") || ""; var card = btn.closest(".qagent-card"); var typed = card.find(".qagent-typed-text").val() || "";
	if (!this.currentChat) { return; } btn.attr("disabled", "disabled");
	this.api("ai_quantumberg.api.confirm_action", { name: this.currentChat.name, action_id: actionId, typed_text: typed }, function(r) { var msg = r.message || {}; if (msg.ok) { self.openChat(self.currentChat.name); self.loadChats(); } else { btn.removeAttr("disabled"); } }, function() { btn.removeAttr("disabled"); });
};

QAgentChatInstance.prototype.cancelAction = function(btn) { var self = this; var actionId = btn.attr("data-action") || ""; if (!this.currentChat) { return; } this.api("ai_quantumberg.api.cancel_action", { name: this.currentChat.name, action_id: actionId }, function() { self.openChat(self.currentChat.name); }, function() {}); };

QAgentChatInstance.prototype.addFiles = function(fileList) {
	var self = this; if (!fileList) { return; }
	var incoming = []; var listLength = fileList.length || 0;
	for (var i = 0; i < listLength; i++) {
		var file = fileList[i]; if (!file) { continue; }
		if (this.attachments.length + (this._uploadsPending || 0) + incoming.length >= QA_MAX_ATTACHMENTS) { this.showNotice("You can attach at most 10 files.", true); break; }
		var ext = qaFileExt(file.name || ""); if (ext === "") { this.showNotice("That file type is not allowed.", true); continue; }
		if (QA_ALLOWED_EXTS.indexOf(ext) < 0) { this.showNotice("That file type is not allowed.", true); continue; }
		if ((file.size || 0) > QA_MAX_FILE_SIZE) { this.showNotice("That file is too large. The limit is 10 MB.", true); continue; }
		if ((file.size || 0) === 0) { this.showNotice("That file is empty.", true); continue; }
		incoming.push(file);
	}
	for (var j = 0; j < incoming.length; j++) {
		(function(file) {
			self._uploadsPending = (self._uploadsPending || 0) + 1;
			self._uploadChain = (self._uploadChain || Promise.resolve())
				.then(function() { return self.uploadOne(file); }, function() { return self.uploadOne(file); })
				.then(function() { self._uploadsPending = Math.max(0, (self._uploadsPending || 0) - 1); self.updateComposer(); }, function() { self._uploadsPending = Math.max(0, (self._uploadsPending || 0) - 1); self.updateComposer(); });
		})(incoming[j]);
	}
};

QAgentChatInstance.prototype.uploadOne = function(file) {
	var self = this;
	return new Promise(function(resolve) {
		if (!file) { resolve(); return; }
		if (self.attachments.length + self.uploadingCount >= QA_MAX_ATTACHMENTS) { self.showNotice("You can attach at most 10 files.", true); resolve(); return; }
		if (!self.currentChat) {
			self.createChat(function(chat) {
				if (chat && chat.name) { self.currentChat = chat; self.uploadOne(file).then(function() { resolve(); }, function() { resolve(); }); }
				else { self.showNotice("Could not start chat. Please try again.", true); resolve(); }
			}, function() { self.showNotice("Could not start chat. Please try again.", true); resolve(); });
			return;
		}
		self.uploadingCount = self.uploadingCount + 1;
		var reader = new FileReader();
		reader.onload = function() {
			var data = reader.result || ""; var comma = String(data).indexOf(","); var b64 = comma >= 0 ? String(data).slice(comma + 1) : String(data);
			self.api("ai_quantumberg.api.upload_attachment", { name: self.currentChat.name, filename: file.name || "file", data: b64 }, function(r) {
				self.uploadingCount = self.uploadingCount - 1; var msg = r.message || {}; if (msg.ok && msg.attachment) { self.attachments.push(msg.attachment); self.renderAttachments(); } else { self.showNotice(msg.error || "That file could not be read. Please check type, size and content.", true); self.updateComposer(); } resolve();
			}, function() { self.uploadingCount = self.uploadingCount - 1; self.showNotice("That file could not be read. Please check type, size and content.", true); self.updateComposer(); resolve(); });
		};
		reader.onerror = function() { self.uploadingCount = self.uploadingCount - 1; self.showNotice("That file could not be read.", true); self.updateComposer(); resolve(); };
		reader.readAsDataURL(file);
	});
};

QAgentChatInstance.prototype.renderAttachmentList = function(attachments, removable) {
	var html = "";
	for (var i = 0; i < attachments.length; i++) {
		var a = attachments[i] || {};
		var name = a.name || a.file_name || a.file || "file";
		var mime = a.mime || "";
		var hasImage = mime.indexOf("image/") === 0 && qaSafeImageSrc(a.url || "");
		var icon = "";
		if (hasImage) { icon = '<img class="qagent-chip-thumb" src="' + this.escape(a.url) + '" alt="" aria-hidden="true">'; }
		else {
			var parts = String(name).split(".");
			var ext = parts.length > 1 ? parts[parts.length - 1] : "FILE";
			ext = ext.slice(0, 4).toUpperCase();
			if (!ext) { ext = "FILE"; }
			icon = '<span class="qagent-chip-icon" aria-hidden="true">' + this.escape(ext) + '</span>';
		}
		html += '<span class="qagent-attach-chip">' + icon + '<span class="qagent-chip-text"><span class="qagent-chip-name" title="' + this.escape(name) + '">' + this.escape(name) + '</span><span class="qagent-chip-size">' + this.escape(this.fileSize(a.size || 0)) + '</span></span>' + (removable ? '<button type="button" class="qagent-chip-remove" data-file="' + this.escape(a.file || "") + '" title="Remove">x</button>' : "") + '</span>';
	}
	return html;
};
QAgentChatInstance.prototype.renderAttachments = function() {
	var box = $(this.root).find(".qagent-attached"); 
	
	if (!this.attachments.length) { box.hide().html(""); this.updateComposer(); return; }
	var rendered = this.renderAttachmentList(this.attachments, true);  box.html(rendered).show();
	this.updateComposer();
};

QAgentChatInstance.prototype.removeAttachment = function(file) { var out = []; for (var i = 0; i < this.attachments.length; i++) { if (this.attachments[i].file !== file) { out.push(this.attachments[i]); } } this.attachments = out; this.renderAttachments(); };
QAgentChatInstance.prototype.copyLast = function() { for (var i = this.messages.length - 1; i >= 0; i--) { if (this.messages[i].role === "assistant" && this.messages[i].content) { this.copyText(this.messages[i].content); return; } } };
QAgentChatInstance.prototype.autoGrow = function() { var ta = $(this.root).find(".qagent-input")[0]; if (!ta) { return; } ta.style.height = "44px"; var h = ta.scrollHeight; if (h < 44) { h = 44; } if (h > 144) { h = 144; ta.style.overflowY = "auto"; } else { ta.style.overflowY = "hidden"; } ta.style.height = h + "px"; };

QAgentChatInstance.prototype.gotoItems = function() {
	var out = [{ label: "Desk home", href: "/desk", parent: "" }];
	var seen = { "/desk": 1 };
	var anchors = document.querySelectorAll(".body-sidebar a[href]");
	for (var i = 0; i < anchors.length; i++) {
		var href = anchors[i].getAttribute("href") || "";
		if (href.indexOf("/desk") !== 0) { continue; }
		var clean = href.split("?")[0].replace(/\/+$/, "");
		if (!clean) { continue; }
		if (clean === "/desk/q-agent") { continue; }
		if (seen[clean]) { continue; }
		var label = "";
		var lab = anchors[i].querySelector(".sidebar-item-label");
		if (lab) { label = (lab.textContent || "").trim(); }
		if (!label) { label = (anchors[i].textContent || "").trim(); }
		if (!label) { continue; }
		var parent = "";
		var child = anchors[i].closest(".sidebar-child-item");
		if (child) {
			var pc = child.parentNode;
			var guard = 0;
			while (pc && pc !== document.body && guard < 8) {
				if (pc.classList && pc.classList.contains("sidebar-item-container")) {
					var pl = pc.querySelector(".standard-sidebar-item .sidebar-item-label");
					if (pl) { parent = (pl.textContent || "").trim(); }
					break;
				}
				pc = pc.parentNode;
				guard = guard + 1;
			}
		}
		seen[clean] = 1;
		out.push({ label: label, href: clean, parent: parent });
	}
	if (out.length < 3) {
		out = [
			{ label: "Desk home", href: "/desk", parent: "" },
			{ label: "Education dashboard", href: "/desk/education-dashboard", parent: "" },
			{ label: "Messages", href: "/desk/messages", parent: "" },
			{ label: "Students", href: "/desk/student", parent: "" }
		];
	}
	return out;
};

QAgentChatInstance.prototype.renderGoto = function() {
	var host = $(this.root).find(".qagent-goto");
	if (!host.length) { return; }
	var items = this.gotoItems();
	var html = "";
	for (var i = 0; i < items.length; i++) {
		html += '<button type="button" class="qagent-goto-row" data-href="' + this.escape(items[i].href) + '" data-label="' + this.escape((items[i].parent ? items[i].parent + " " : "") + items[i].label) + '">';
		if (items[i].parent) { html += '<span class="qagent-goto-parent">' + this.escape(items[i].parent) + '</span>'; }
		html += '<span class="qagent-goto-label">' + this.escape(items[i].label) + '</span></button>';
	}
	host.find(".qagent-goto-list").html(html);
	var search = host.find(".qagent-goto-search");
	search.val("");
};

QAgentChatInstance.prototype.openGoto = function() {
	var host = $(this.root).find(".qagent-goto");
	if (!host.length) { return; }
	this.renderGoto();
	host.addClass("is-open");
	var sheet = host.find(".qagent-goto-sheet")[0];
	if (sheet) { sheet.setAttribute("tabindex", "-1"); sheet.focus(); }
};

QAgentChatInstance.prototype.closeGoto = function() {
	var host = $(this.root).find(".qagent-goto");
	if (!host.length || !host.hasClass("is-open")) { return; }
	host.removeClass("is-open");
	var btn = $(this.root).find(".qagent-deskbtn")[0];
	if (btn) { btn.focus(); }
};

QAgentChatInstance.prototype.isGotoOpen = function() { var host = $(this.root).find(".qagent-goto"); return !!(host.length && host.hasClass("is-open")); };

QAgentChatInstance.prototype.filterGoto = function(q) {
	q = (q || "").toLowerCase();
	var rows = $(this.root).find(".qagent-goto-row");
	for (var i = 0; i < rows.length; i++) {
		var t = (rows.eq(i).attr("data-label") || "").toLowerCase();
		rows.eq(i).toggle(t.indexOf(q) >= 0);
	}
};

QAgentChatInstance.prototype.navigate = function(href) {
	if (!href) { return; }
	this.closeGoto();
	qaSetSideOpen(this, false);
	var path = String(href).split("?")[0].replace(/\/+$/, "");
	var parts = [];
	if (path.indexOf("/desk/") === 0) { parts = path.slice(6).split("/"); }
	if (window.frappe && frappe.set_route) {
		if (parts.length) { frappe.set_route.apply(frappe, parts); }
		else { frappe.set_route(""); }
	} else {
		window.location.assign(href);
	}
};

window.QAgentChat = QAgentChat;
})();
