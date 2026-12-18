(function() {
if (window.top !== window.self) { return; }
var CSS_URL = "/assets/ai_quantumberg/css/q_agent.css";
var CHAT_URL = "/assets/ai_quantumberg/js/q_agent_chat.js";
var MANIFEST_URL = "/assets/ai_quantumberg/build.json";
var SVG_URL = "/assets/ai_quantumberg/images/q_agent_bot.svg";
var BUILD = "20261218a2";
var panel = null;
var instance = null;
var chatId = null;
var observer = null;
var throttleTimer = null;
var cssLoaded = false;
function allowed() { return !!(window.frappe && frappe.boot && frappe.boot.q_agent && frappe.boot.q_agent.allowed); }
function onQAgentPage() { var path = window.location.pathname || ""; if (path.indexOf("/desk/q-agent") >= 0) { return true; } if (window.frappe && frappe.get_route) { var r = frappe.get_route(); if (r && r.length && (r[0] === "q-agent" || r[0] === "q_agent")) { return true; } } return false; }
function getManifest(cb) {
fetch(MANIFEST_URL, { cache: "no-store" }).then(function(resp) { return resp.json(); }, function() { return null; }).then(function(data) {
if (data && data.build) { BUILD = String(data.build); }
cb();
}, function() { cb(); });
}
function ensureCss(cb) {
var existing = document.getElementById("qagent-css");
if (existing) { existing.href = CSS_URL + "?v=" + BUILD; cssLoaded = true; cb(); return; }
var link = document.createElement("link");
link.id = "qagent-css";
link.rel = "stylesheet";
link.href = CSS_URL + "?v=" + BUILD;
link.onload = function() { cssLoaded = true; reveal(); cb(); };
link.onerror = function() { cssLoaded = true; reveal(); cb(); };
document.head.appendChild(link);
setTimeout(function() { cssLoaded = true; reveal(); }, 1500);
}
function reveal() { var els = document.querySelectorAll(".qagent-root, .qagent-panel"); for (var i = 0; i < els.length; i++) { els[i].style.visibility = "visible"; els[i].style.opacity = "1"; } }
function ensureJs(cb) {
if (window.QAgentChat) { cb(); return; }
var existing = document.getElementById("qagent-chat-js");
if (existing) { existing.addEventListener("load", cb); return; }
var s = document.createElement("script");
s.id = "qagent-chat-js";
s.src = CHAT_URL + "?v=" + BUILD;
s.onload = function() { cb(); };
s.onerror = function() { cb(); };
document.head.appendChild(s);
}
function ensurePanel() { if (panel) { return; } panel = document.createElement("div"); panel.className = "qagent-panel"; panel.id = "qagent-panel";  document.body.appendChild(panel); }
function botImg(size) { return '<img src="' + SVG_URL + '?v=' + BUILD + '" width="' + size + '" height="' + size + '" alt="" aria-hidden="true" decoding="async">'; }
function hide() { if (!panel) { return; } if (instance && instance.closeDrawer) { instance.closeDrawer(); } panel.classList.remove("qagent-panel-open"); panel.classList.remove("qagent-popup"); panel.classList.remove("qagent-side-panel"); document.body.classList.remove("qagent-panel-active"); document.body.classList.remove("qagent-popup-active"); renderFloating(); renderSidebarItem(); }
function showPanel(mode) {
ensurePanel();
getManifest(function() { ensureCss(function() {}); ensureJs(function() { if (!instance) { instance = window.QAgentChat.mount(panel, { mode: "panel", chat: chatId, hideSidebar: false, onClose: hide }); } reveal(); selfHeal(); }); });
panel.classList.add("qagent-panel-open"); panel.classList.remove(mode === "popup" ? "qagent-side-panel" : "qagent-popup"); panel.classList.add(mode === "popup" ? "qagent-popup" : "qagent-side-panel"); document.body.classList.toggle("qagent-panel-active", mode !== "popup"); document.body.classList.toggle("qagent-popup-active", mode === "popup"); if (instance && instance.startDraft) { instance.startDraft(); } if (instance && instance.closeDrawer) { instance.closeDrawer(); }
renderFloating(); renderSidebarItem();
}
function showSide() { showPanel("side"); }
function showPopup() { showPanel("popup"); }
function toggleSide() { if (isOpen() && panel && panel.classList.contains("qagent-side-panel")) { hide(); } else { showSide(); } }
function togglePopup() { if (isOpen() && panel && panel.classList.contains("qagent-popup")) { hide(); } else { showPopup(); } }
function isOpen() { return !!(panel && panel.classList.contains("qagent-panel-open")); }
function selfHeal() {
var root = document.querySelector(".qagent-root");
if (!root) { return; }
var computed = "";
if (window.getComputedStyle) { computed = (getComputedStyle(root).getPropertyValue("--qa-build") || "").trim().replace(/\"/g, ""); }
if (computed === BUILD) { return; }
var link = document.getElementById("qagent-css");
if (!link) { return; }
var base = CSS_URL + "?v=" + BUILD;
if (link.href.indexOf("&r=") < 0) { link.href = base + "&r=" + Date.now(); }
setTimeout(function() { reveal(); }, 600);
}
function renderSidebarItem() {
if (!allowed() || onQAgentPage()) { removeSidebarItem(); return; }
var container = document.querySelector(".body-sidebar .standard-items-sections");
if (!container) { renderFloating(); return; }
var existing = document.getElementById("qagent-launcher-item");
if (!existing) { var row = document.createElement("div"); row.id = "qagent-launcher-item"; row.className = "sidebar-item qagent-launcher-item qagent-sidebar-item"; var notif = container.querySelector(".sidebar-notification"); if (notif && notif.parentNode === container) { container.insertBefore(row, notif.nextSibling); } else { container.appendChild(row); } } else { existing.innerHTML = ""; }
var row2 = document.getElementById("qagent-launcher-item");
row2.innerHTML = '<a class="qagent-sidebar-link" title="Q agent (Alt+Q)">' + botImg(22) + '<span class="qagent-sidebar-label">Q agent</span><span class="qagent-sidebar-hint">Alt+Q</span></a>';
row2.querySelector("a").addEventListener("click", function(ev) { ev.preventDefault(); toggleSide(); });
}
function removeSidebarItem() { var el = document.getElementById("qagent-launcher-item"); if (el && el.parentNode) { el.parentNode.removeChild(el); } }
function renderFloating() { if (!allowed() || isOpen()) { removeFloating(); return; } var btn = document.getElementById("qagent-fab"); if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "qagent-fab"; btn.className = "qagent-fab"; btn.title = "Q agent (Alt+Q)"; btn.setAttribute("aria-label", "Open Q agent"); document.body.appendChild(btn); btn.addEventListener("click", toggleSide); } if (btn.innerHTML === "") { btn.innerHTML = botImg(32); } }
function removeFloating() { var btn = document.getElementById("qagent-fab"); if (btn && btn.parentNode) { btn.parentNode.removeChild(btn); } }
function inject() { if (!allowed()) { removeSidebarItem(); removeFloating(); return; } if (onQAgentPage()) { removeSidebarItem(); renderFloating(); return; } renderSidebarItem(); renderFloating(); }
function throttledInject() { if (throttleTimer) { return; } throttleTimer = setTimeout(function() { throttleTimer = null; inject(); }, 200); }
function registerShortcuts() { document.addEventListener("keydown", function(ev) { if (ev.altKey && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && ev.code === "KeyQ") { ev.preventDefault(); ev.stopPropagation(); toggleSide(); return; } if (ev.key === "Escape" && isOpen()) { if (instance && instance.isDrawerOpen && instance.isDrawerOpen()) { ev.preventDefault(); ev.stopPropagation(); instance.closeDrawer(); return; } if (instance && instance.isGotoOpen && instance.isGotoOpen()) { ev.preventDefault(); ev.stopPropagation(); instance.closeGoto(); return; } hide(); } }, true); }
function observe() { var container = document.querySelector(".body-sidebar"); if (!container || !window.MutationObserver) { return; } if (observer) { observer.disconnect(); } observer = new MutationObserver(throttledInject); observer.observe(container, { childList: true, subtree: true }); }
function boot() { getManifest(function() { ensureCss(function() {}); }); inject(); registerShortcuts(); observe(); if (window.$) { $(document).on("page-change", function() { inject(); observe(); }); }  }
window.QAgentLauncher = { open: showSide, close: hide, toggle: toggleSide, isOpen: isOpen, openPopup: showPopup, togglePopup: togglePopup };
if (window.$) { $(boot); } else { window.addEventListener("load", boot); }
})();