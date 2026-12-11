var QAGENT_PROVIDER_DEFAULTS = {
	"Anthropic": "https://api.anthropic.com/v1",
	"OpenAI": "https://api.openai.com/v1",
	"OpenAI Compatible": "",
	"Google Gemini": "https://generativelanguage.googleapis.com/v1beta/openai",
	"Mistral": "https://api.mistral.ai/v1",
	"Groq": "https://api.groq.com/openai/v1",
	"DeepSeek": "https://api.deepseek.com/v1",
	"xAI": "https://api.x.ai/v1",
	"OpenRouter": "https://openrouter.ai/api/v1",
	"Together AI": "https://api.together.xyz/v1",
	"Fireworks AI": "https://api.fireworks.ai/inference/v1",
	"Ollama (local)": "http://localhost:11434/v1",
	"LM Studio (local)": "http://localhost:1234/v1"
};

var QAGENT_LOCAL_NOTE = "If Ollama runs on Windows and Frappe on WSL, localhost may not work; use the Windows host address.";

function qagentLoadSettingsCss() {
	if (document.getElementById("qagent-css")) { return; }
	var link = document.createElement("link");
	link.id = "qagent-css";
	link.rel = "stylesheet";
	link.href = "/assets/ai_quantumberg/css/q_agent.css?v=20261211z8";
	document.head.appendChild(link);
}

function qagentSettingsSetHints(frm) {
	var provider = frm.doc.provider || "OpenAI";
	var fallback = QAGENT_PROVIDER_DEFAULTS[provider] || "";
	var placeholder = fallback || "https://your-server/v1";
	frm.set_df_property("base_url", "placeholder", placeholder);
	var description = "Optional override. Leave blank to use the provider default.";
	if (provider === "Ollama (local)" || provider === "LM Studio (local)") {
		description = QAGENT_LOCAL_NOTE;
	}
	if (provider === "OpenAI Compatible") {
		description = "Required for OpenAI Compatible. Example: https://your-server/v1";
	}
	frm.set_df_property("base_url", "description", description);
}

function qagentDialog(title) {
	qagentLoadSettingsCss();
	var d = new frappe.ui.Dialog({
		title: title,
		fields: [{ fieldtype: "HTML", fieldname: "body", options: '<div class="qagent-settings-dialog"><div class="qagent-settings-body">Loading...</div></div>' }],
		primary_action_label: "Close",
		primary_action: function() { d.hide(); }
	});
	d.show();
	return d;
}

function qagentSetBody(d, html) {
	var area = d.$wrapper.find(".qagent-settings-body");
	if (area.length) { area.html(html); }
}

function qagentStatusHtml(kind, msg, meta) {
	var icon = "&#10004;";
	var cls = "qagent-status-ok";
	if (kind === "fail") { icon = "&#10006;"; cls = "qagent-status-fail"; }
	if (kind === "warn") { icon = "&#9888;"; cls = "qagent-status-warn"; }
	var html = '<div class="qagent-status-row ' + cls + '"><span class="qagent-status-icon">' + icon + '</span><span class="qagent-status-msg"></span></div>';
	if (meta) { html += '<div class="qagent-status-meta"></div>'; }
	var wrap = $('<div>' + html + '</div>');
	wrap.find(".qagent-status-msg").text(msg || "");
	if (meta) { wrap.find(".qagent-status-meta").text(meta); }
	return wrap.html();
}

function qagentMetaLine(result) {
	var parts = [];
	if (result && result.provider) { parts.push(String(result.provider)); }
	if (result && result.model) { parts.push(String(result.model)); }
	if (result && typeof result.ms === "number") { parts.push(String(result.ms) + " ms"); }
	return parts.join(" \u00b7 ");
}

function qagentShowDirty(d) {
	qagentSetBody(d, qagentStatusHtml("warn", "Save first. The test uses the saved settings.", ""));
}

function qagentShowLoading(d, msg) {
	qagentSetBody(d, '<div class="qagent-status-row qagent-status-loading"><span class="qagent-status-icon qagent-spin">&#8635;</span><span class="qagent-status-msg"></span></div>');
	d.$wrapper.find(".qagent-status-msg").text(msg || "Working...");
}

function qagentShowError(d, msg) {
	qagentSetBody(d, qagentStatusHtml("fail", msg || "No reply from the server. Check the Error Log.", ""));
}

function qagentResultMessage(result) {
	if (!result) { return "No reply from the server. Check the Error Log."; }
	return result.message || result.error || "No reply from the server. Check the Error Log.";
}

function qagentTestConnection(frm) {
	var d = qagentDialog("Test connection");
	if (frm.is_dirty()) { qagentShowDirty(d); return; }
	qagentShowLoading(d, "Testing the saved settings...");
	frappe.call({
		method: "ai_quantumberg.api.test_connection",
		type: "POST",
		callback: function(r) {
			var result = (r && r.message) ? r.message : null;
			if (!result) { qagentShowError(d, "No reply from the server. Check the Error Log."); return; }
			var kind = result.ok ? "ok" : "fail";
			qagentSetBody(d, qagentStatusHtml(kind, qagentResultMessage(result), qagentMetaLine(result)));
		},
		error: function() {
			qagentShowError(d, "No reply from the server. Check the Error Log.");
		}
	});
}

function qagentShowModels(frm, d, models) {
	var html = '<div class="qagent-models-wrap">';
	html += '<input type="text" class="qagent-model-search" placeholder="Filter models">';
	html += '<div class="qagent-model-list">';
	if (!models.length) {
		html += '<div class="qagent-model-empty">No models returned.</div>';
	}
	var current = frm.doc.model || "";
	var i = 0;
	for (i = 0; i < models.length; i++) {
		var m = String(models[i]);
		var cls = "qagent-model-option";
		if (m === current) { cls += " is-current"; }
		html += '<button type="button" class="' + cls + '" data-model="' + encodeURIComponent(m) + '"><span class="qagent-model-check">' + (m === current ? "&#10003;" : "") + '</span><span class="qagent-model-id"></span></button>';
	}
	html += '</div></div>';
	qagentSetBody(d, html);
	var items = d.$wrapper.find(".qagent-model-option");
	var j = 0;
	for (j = 0; j < items.length; j++) {
		(function(el) {
			var val = decodeURIComponent($(el).attr("data-model") || "");
			$(el).find(".qagent-model-id").text(val);
		})(items[j]);
	}
	d.$wrapper.off("input.qagentmodel").on("input.qagentmodel", ".qagent-model-search", function() {
		var q = ($(this).val() || "").toLowerCase();
		var btns = d.$wrapper.find(".qagent-model-option");
		var k = 0;
		for (k = 0; k < btns.length; k++) {
			var b = $(btns[k]);
			var id = decodeURIComponent(b.attr("data-model") || "").toLowerCase();
			b.toggle(!q || id.indexOf(q) !== -1);
		}
	});
	d.$wrapper.off("click.qagentmodel").on("click.qagentmodel", ".qagent-model-option", function() {
		var value = decodeURIComponent($(this).attr("data-model") || "");
		frm.set_value("model", value);
		d.hide();
		frappe.show_alert({message: "Model set to " + value + ". Click Save.", indicator: "green"});
	});
}

function qagentFetchModels(frm) {
	var d = qagentDialog("Fetch models");
	if (frm.is_dirty()) { qagentShowDirty(d); return; }
	qagentShowLoading(d, "Loading models from the saved settings...");
	frappe.call({
		method: "ai_quantumberg.api.fetch_models",
		type: "POST",
		callback: function(r) {
			var result = (r && r.message) ? r.message : null;
			if (!result) { qagentShowError(d, "No reply from the server. Check the Error Log."); return; }
			if (!result.ok) { qagentShowError(d, qagentResultMessage(result)); return; }
			qagentShowModels(frm, d, result.models || []);
		},
		error: function() {
			qagentShowError(d, "No reply from the server. Check the Error Log.");
		}
	});
}

function qagentTestTools(frm) {
	var d = qagentDialog("Test tools");
	if (frm.is_dirty()) { qagentShowDirty(d); return; }
	qagentShowLoading(d, "Testing tool calling with the saved settings...");
	frappe.call({
		method: "ai_quantumberg.api.test_tools",
		type: "POST",
		callback: function(r) {
			var result = (r && r.message) ? r.message : null;
			if (!result) { qagentShowError(d, "No reply from the server. Check the Error Log."); return; }
			var kind = "fail";
			if (result.ok && result.tools === "yes") { kind = "ok"; }
			if (result.ok && result.tools === "no") { kind = "warn"; }
			qagentSetBody(d, qagentStatusHtml(kind, qagentResultMessage(result), qagentMetaLine(result)));
		},
		error: function() {
			qagentShowError(d, "No reply from the server. Check the Error Log.");
		}
	});
}

function qagentTestImage(frm) {
	var d = qagentDialog("Test image");
	if (frm.is_dirty()) { qagentShowDirty(d); return; }
	qagentShowLoading(d, "Sending a small test image with the saved settings...");
	frappe.call({
		method: "ai_quantumberg.api.test_image",
		type: "POST",
		callback: function(r) {
			var result = (r && r.message) ? r.message : null;
			if (!result) { qagentShowError(d, "No reply from the server. Check the Error Log."); return; }
			var kind = "fail";
			if (result.image === "yes") { kind = "ok"; }
			else if (result.image === "no") { kind = "warn"; }
			qagentSetBody(d, qagentStatusHtml(kind, qagentResultMessage(result), qagentMetaLine(result)));
		},
		error: function() {
			qagentShowError(d, "No reply from the server. Check the Error Log.");
		}
	});
}

frappe.ui.form.on("Q Agent Settings", {
	refresh: function(frm) {
		qagentLoadSettingsCss();
		qagentSettingsSetHints(frm);
		if (frappe.user.has_role("System Manager") || frappe.user.has_role("Administrator")) {
			frm.add_custom_button("Test connection", function() { qagentTestConnection(frm); });
			frm.add_custom_button("Fetch models", function() { qagentFetchModels(frm); });
			frm.add_custom_button("Test tools", function() { qagentTestTools(frm); });
			frm.add_custom_button("Test image", function() { qagentTestImage(frm); });
		}
	},
	provider: function(frm) {
		qagentSettingsSetHints(frm);
	}
});
