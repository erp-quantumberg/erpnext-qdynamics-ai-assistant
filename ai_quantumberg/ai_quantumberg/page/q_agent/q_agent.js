function loadQAgentChat(cb, fail) {
	var done = false;
	var timer = setTimeout(function() { if (done) { return; } done = true; if (fail) { fail(); } }, 8000);
	var build = "20261211z8";
	fetch("/assets/ai_quantumberg/build.json", { cache: "no-store" }).then(function(resp) { return resp.json(); }, function() { return null; }).then(function(data) {
		if (data && data.build) { build = String(data.build); }
		var existing = document.getElementById("qagent-chat-js");
		if (window.QAgentChat) { if (done) { return; } done = true; clearTimeout(timer); cb(); return; }
		if (existing) { existing.addEventListener("load", function() { if (done) { return; } done = true; clearTimeout(timer); cb(); }); return; }
		var s = document.createElement("script");
		s.id = "qagent-chat-js";
		s.src = "/assets/ai_quantumberg/js/q_agent_chat.js?v=" + build;
		s.onload = function() { if (done) { return; } done = true; clearTimeout(timer); cb(); };
		s.onerror = function() { if (done) { return; } done = true; clearTimeout(timer); if (fail) { fail(); } };
		document.head.appendChild(s);
	}, function() {
		var s = document.createElement("script");
		s.id = "qagent-chat-js";
		s.src = "/assets/ai_quantumberg/js/q_agent_chat.js?v=" + build;
		s.onload = function() { if (done) { return; } done = true; clearTimeout(timer); cb(); };
		s.onerror = function() { if (done) { return; } done = true; clearTimeout(timer); if (fail) { fail(); } };
		document.head.appendChild(s);
	});
}

frappe.pages["q-agent"].on_page_load = function(wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: "Q agent",
		single_column: true
	});
	page.page_head.hide();
	page.main.css({padding: "0", margin: "0", overflow: "hidden"});
	$(wrapper).addClass("qagent-page");
	var host = $(wrapper).find(".layout-main-section");
	if (!host.length) { host = page.main; }
	host.html("");
	var root = document.getElementById("qagent-page-root");
	if (!root) {
		root = document.createElement("div");
		root.id = "qagent-page-root";
		root.className = "qagent-page-host";
		document.body.appendChild(root);
	}
	root.style.display = "block";
	root.innerHTML = '<div class="qagent-skel" style="position:fixed;top:12px;right:12px;bottom:12px;left:var(--qa-left,12px);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;border:1px solid #e6e2f2;border-radius:16px;background:#f6f4fb;z-index:100"><img src="/assets/ai_quantumberg/images/q_agent_bot.svg" width="112" height="112" alt="" style="display:block"><div style="color:#6b6785;font:14px sans-serif">Loading Q agent...</div></div>';
	var chatParam = "";
	if (window.frappe && frappe.get_route) {
		var route = frappe.get_route();
		chatParam = (route && route.length > 1) ? route[route.length - 1] : "";
	}
	if (!chatParam && window.location && window.location.search) {
		var match = window.location.search.match(/[?&]chat=([^&]+)/);
		if (match) chatParam = decodeURIComponent(match[1]);
	}
	function showFail() {
		root.innerHTML = '<div class="qagent-load-fail" style="position:fixed;top:12px;right:12px;bottom:12px;left:var(--qa-left,12px);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;border:1px solid #e6e2f2;border-radius:16px;background:#f6f4fb;z-index:100"><img src="/assets/ai_quantumberg/images/q_agent_bot.svg" width="112" height="112" alt="" style="display:block"><div style="color:#6b6785;font:14px sans-serif">Q agent could not load.</div><button type="button" class="qagent-retry-load" style="padding:8px 14px;border:1px solid #d8d6e6;border-radius:8px;background:#fff;cursor:pointer">Retry</button></div>';
		var btn = root.querySelector(".qagent-retry-load");
		if (btn) { btn.addEventListener("click", function() { start(); }); }
	}
	function mountChat() {
		if (!window.QAgentChat) { showFail(); return; }
		wrapper.qagent_instance = window.QAgentChat.mount(root, {
			mode: "page",
			chat: chatParam || null
		});
	}
	function start() {
		root.style.display = "block";
		if (window.QAgentChat) { mountChat(); return; }
		loadQAgentChat(mountChat, showFail);
	}
	start();
};

function qagentRouteRootShow() {
	var root = document.getElementById("qagent-page-root");
	if (!root) { return; }
	var route = (window.frappe && frappe.get_route) ? frappe.get_route() : [];
	var onPage = route && route[0] === "q-agent";
	root.style.display = onPage ? "block" : "none";
}
function qagentBindRoute() {
	if (window.frappe && frappe.router && frappe.router.on) { frappe.router.on("change", qagentRouteRootShow); }
	if (window.$) { $(document).on("page-change.qagent", qagentRouteRootShow); }
}
frappe.pages["q-agent"].on_page_show = function(wrapper) {
	$(wrapper).addClass("qagent-page");
	$(wrapper).closest(".page-container, .layout-main-section-wrapper, .page-content").addClass("qagent-lock-wrap");
	var page = $(wrapper).closest(".page");
	if (page.length) { page.addClass("qagent-lock-wrap"); }
	qagentRouteRootShow();
	if (wrapper.qagent_instance && wrapper.qagent_instance.startDraft) { wrapper.qagent_instance.startDraft(); }
	if (wrapper.qagent_instance && wrapper.qagent_instance.applyLayout) { wrapper.qagent_instance.applyLayout(); }
};

frappe.pages["q-agent"].on_page_hide = function(wrapper) {
	$(wrapper).removeClass("qagent-page");
	$(wrapper).closest(".page-container, .layout-main-section-wrapper, .page-content, .page").removeClass("qagent-lock-wrap");
	if (wrapper.qagent_instance && wrapper.qagent_instance.closeDrawer) { wrapper.qagent_instance.closeDrawer(); }
	qagentRouteRootShow();
};
qagentBindRoute();

