#!/usr/bin/env python3
"""Set or check the single Q agent build version across build.json, CSS and hooks."""
import json
import os
import re
import sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD_JSON = APP + "/public/build.json"
CSS = APP + "/public/css/q_agent.css"
HOOKS = APP + "/hooks.py"
SETTINGS_JS = APP + "/ai_quantumberg/doctype/q_agent_settings/q_agent_settings.js"
PAGE_JS = APP + "/ai_quantumberg/page/q_agent/q_agent.js"
WEB_WIDGET_JS = APP + "/public/js/q_agent_web_widget.js"
WEB_WIDGET_PY = APP + "/web_widget.py"


def read_build():
    with open(BUILD_JSON) as f:
        return json.load(f)["build"]


def set_build(build):
    with open(BUILD_JSON, "w") as f:
        json.dump({"build": build}, f)
        f.write("\n")
    css = open(CSS).read()
    if re.search(r"--qa-build:\s*[^;]+;", css):
        css = re.sub(r"--qa-build:\s*[^;]+;", '--qa-build:"' + build + '";', css)
    else:
        css = css + '\n.qagent-root,.qagent-panel{--qa-build:"' + build + '";}\n'
    if (not re.search(r"\.qagent-root,\.qagent-panel\{[^}]*--qa-build", css)
            and not re.search(r"\.qagent-root\s*\{[^}]*--qa-build", css)):
        css = re.sub(r"\.qagent-root\{", '.qagent-root{--qa-build:"' + build + '";', css, count=1)
    open(CSS, "w").write(css)
    hooks = open(HOOKS).read()
    hooks = re.sub(r'app_include_js = "/assets/ai_quantumberg/js/q_agent_launcher\.js\?v=[^"]*"',
                   'app_include_js = "/assets/ai_quantumberg/js/q_agent_launcher.js?v=' + build + '"', hooks)
    open(HOOKS, "w").write(hooks)
    js_replacements = [
        (APP + "/public/js/q_agent_chat.js", r'var QAGENT_BUILD = "[^"]*";', 'var QAGENT_BUILD = "' + build + '";'),
        (APP + "/public/js/q_agent_launcher.js", r'var BUILD = "[^"]*";', 'var BUILD = "' + build + '";'),
        (APP + "/public/js/q_agent_voice.js", r'var QAGENT_BUILD = "[^"]*";', 'var QAGENT_BUILD = "' + build + '";'),
        (APP + "/public/js/q_agent_voice_ui.js", r'var QAGENT_BUILD = "[^"]*";', 'var QAGENT_BUILD = "' + build + '";'),
        (SETTINGS_JS, r'link\.href = "/assets/ai_quantumberg/css/q_agent\.css\?v=[^"]*";', 'link.href = "/assets/ai_quantumberg/css/q_agent.css?v=' + build + '";'),
        (PAGE_JS, r'var build = "[^"]*";', 'var build = "' + build + '";'),
        (WEB_WIDGET_JS, r'var BUILD = "[^"]*";', 'var BUILD = "' + build + '";'),
        (WEB_WIDGET_PY, r'WIDGET_BUILD = "[^"]*"', 'WIDGET_BUILD = "' + build + '"'),
    ]
    for js_path, pattern, replacement in js_replacements:
        if not os.path.exists(js_path):
            continue
        js = open(js_path).read()
        js = re.sub(pattern, replacement, js, count=1)
        open(js_path, "w").write(js)


def check():
    build = read_build()
    css = open(CSS).read()
    hooks = open(HOOKS).read()
    css_match = re.search(r"--qa-build:\s*\"?([^;\"\s]+)\"?;", css)
    css_build = css_match.group(1) if css_match else ""
    hook_match = re.search(r"q_agent_launcher\.js\?v=([^\"']+)", hooks)
    hook_build = hook_match.group(1) if hook_match else ""
    widget_js_build = ""
    widget_py_build = ""
    if os.path.exists(WEB_WIDGET_JS):
        match = re.search(r'var BUILD = "([^"]*)"', open(WEB_WIDGET_JS).read())
        widget_js_build = match.group(1) if match else ""
    if os.path.exists(WEB_WIDGET_PY):
        match = re.search(r'WIDGET_BUILD = "([^"]*)"', open(WEB_WIDGET_PY).read())
        widget_py_build = match.group(1) if match else ""
    ok = (css_build == build and hook_build == build
          and widget_js_build == build and widget_py_build == build)
    print("build=" + build + " css=" + css_build + " hooks=" + hook_build
          + " widget_js=" + widget_js_build + " widget_py=" + widget_py_build
          + " ok=" + str(ok))
    return ok


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--check":
        sys.exit(0 if check() else 1)
    if args:
        set_build(args[0])
    sys.exit(0 if check() else 1)
