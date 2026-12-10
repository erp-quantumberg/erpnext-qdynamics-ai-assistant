import json

import frappe
from frappe.utils import cstr

NEVER_DOCTYPES = [
    "Q Agent Settings",
    "Q Agent Chat",
    "User",
    "Role",
    "DocPerm",
    "Custom DocPerm",
    "User Permission",
    "System Settings",
    "Email Account",
    "Email Domain",
    "Email Queue",
    "Communication",
    "OAuth Client",
    "OAuth Provider Settings",
    "OAuth Bearer Token",
    "OAuth Authorization Code",
    "Social Login Key",
    "Connected App",
    "Token Cache",
    "Webhook",
    "Integration Request",
    "Access Log",
    "Activity Log",
    "Error Log",
    "Error Snapshot",
    "Scheduled Job Log",
    "Console Log",
    "Deleted Document",
    "Version",
    "Data Import",
    "Prepared Report",
    "Document Share",
    "Message Group",
    "Group Message",
    "Group Message Read",
    "Message Group Removed Member",
    "Group Poll",
]

NEVER_MODULES = ["Raven"]

ACTION_BLOCKED_MODULES = [
    "Core", "Custom", "Email", "Integrations", "Automation", "Printing",
    "Website", "Raven", "Desk", "Workflow",
]

ACTION_BLOCKED_DOCTYPES = [
    "DocType", "Customize Form", "Custom Field", "Server Script",
    "Client Script", "Property Setter", "Patch Log", "System Console",
    "Scheduled Job Type",
]

SECRET_FIELD_PATTERNS = ["password", "secret", "token", "api_key", "private_key"]
SENSITIVE_FIELD_TYPES = ["Password"]

PROTECTED_MSG = "Q agent is not allowed to open {0} (protected)"
NO_PERM_MSG = "You do not have permission to read {0}"


def _norm(s):
    if s is None:
        return ""
    try:
        return cstr(s).strip()
    except Exception:
        return ""


def _blocked_doctypes_setting():
    out = {}
    for d in NEVER_DOCTYPES:
        out[d.lower()] = True
    try:
        settings = frappe.get_single("Q Agent Settings")
        for row in (settings.get("blocked_doctypes") or []):
            name = _norm(row.get("target_doctype") or "").lower()
            if name:
                out[name] = True
    except Exception:
        pass
    return out


def _blocked_fields_setting():
    out = []
    try:
        settings = frappe.get_single("Q Agent Settings")
        for row in (settings.get("blocked_fields") or []):
            dt = _norm(row.get("target_doctype") or "*")
            fn = _norm(row.get("fieldname") or "")
            if fn:
                out.append((dt.lower() or "*", fn.lower()))
    except Exception:
        pass
    return out


def _module_of(doctype):
    try:
        return cstr(frappe.get_meta(doctype).module or "")
    except Exception:
        return ""


def _app_of(doctype):
    try:
        return cstr(frappe.get_doctype_app(doctype) or "")
    except Exception:
        try:
            from frappe.modules.utils import get_module_app
            return cstr(get_module_app(_module_of(doctype)) or "")
        except Exception:
            return ""


def app_and_module(doctype):
    return _app_of(doctype), _module_of(doctype)


def _is_raven(doctype, meta=None):
    mod = ""
    try:
        mod = cstr((meta or frappe.get_meta(doctype)).module or "")
    except Exception:
        mod = ""
    if mod.lower() == "raven":
        return True
    if _norm(doctype).lower().startswith("raven"):
        return True
    return False


def field_is_secret(fieldname, fieldtype=None, doctype=None):
    fn = _norm(fieldname).lower()
    if fieldtype in SENSITIVE_FIELD_TYPES:
        return True
    for pat in SECRET_FIELD_PATTERNS:
        if pat in fn:
            return True
    if doctype:
        dl = doctype.lower()
        for (bdt, bfn) in _blocked_fields_setting():
            if bfn == fn and bdt in ("*", dl):
                return True
    return False


def field_is_blocked(doctype, fieldname):
    fn = _norm(fieldname).lower()
    dl = _norm(doctype).lower()
    for (bdt, bfn) in _blocked_fields_setting():
        if bfn == fn and bdt in ("*", dl):
            return True
    return False


def resolve_doctype(text, user=None):
    """Resolve case-insensitive name or label. Returns dict {name,label,...} or None."""
    q = _norm(text)
    if not q:
        return None
    rows = frappe.get_all("DocType", fields=["name", "module"])
    ql = q.lower()
    exact = []
    label = []
    for r in rows:
        if _norm(r.get("name")).lower() == ql:
            exact.append(r)
        elif _norm(r.get("name")).lower() == ql:
            label.append(r)
    pick = None
    if len(exact) == 1:
        pick = exact[0]
    elif len(label) == 1:
        pick = label[0]
    elif len(exact) + len(label) == 1:
        pick = (exact + label)[0]
    if pick:
        return pick
    found = find_doctype(q, user=user)
    if isinstance(found, dict) and found.get("name"):
        return {"name": found["name"], "label": found.get("label") or found["name"], "module": found.get("module") or ""}
    if isinstance(found, dict) and found.get("did_you_mean"):
        guess = found["did_you_mean"][0]
        return {"name": guess, "label": guess, "module": ""}
    return None


def find_doctype(text, user=None):
    """Public find_doctype tool logic."""
    q = _norm(text)
    if not q:
        return {"error": "Provide a DocType name.", "did_you_mean": []}
    rows = frappe.get_all("DocType", fields=["name", "module"])
    ql = q.lower()
    exact = []
    label = []
    like = []
    for r in rows:
        name = _norm(r.get("name"))
        lab = name
        if name.lower() == ql or lab.lower() == ql:
            exact.append(r)
        elif ql in name.lower() or ql in lab.lower():
            like.append(r)
    matches = exact + label
    if len(matches) == 1:
        r = matches[0]
        return {"name": r["name"], "label": r["name"], "module": r.get("module") or "", "matched": True, "note": "Resolved to " + r["name"]}
    if len(matches) > 1:
        suggestions = [m["name"] for m in matches][:5]
        return {"error": "Several DocTypes match.", "did_you_mean": suggestions}
    if len(like) >= 1:
        suggestions = [m["name"] for m in like][:5]
        return {"error": "No exact DocType match.", "did_you_mean": suggestions}
    try:
        import difflib
        names = [_norm(r.get("name")) for r in rows]
        close = difflib.get_close_matches(q, names, n=5, cutoff=0.6)
    except Exception:
        close = []
    return {"error": "No DocType match.", "did_you_mean": close[:5]}


def _resolve_name_or_throw(doctype, user=None):
    q = _norm(doctype)
    try:
        if frappe.db.exists("DocType", q):
            return q
    except Exception:
        pass
    pick = resolve_doctype(q, user=user)
    if pick:
        return _norm(pick.get("name"))
    return q


def is_doctype_allowed(doctype, ptype="read", user=None):
    doctype = _norm(doctype)
    if not doctype:
        return False
    if not user:
        user = frappe.session.user
    try:
        if not frappe.db.exists("DocType", doctype):
            resolved = resolve_doctype(doctype, user=user)
            if resolved:
                doctype = _norm(resolved.get("name"))
            if not frappe.db.exists("DocType", doctype):
                return False
    except Exception:
        return False
    try:
        meta = frappe.get_meta(doctype)
    except Exception:
        return False
    low = doctype.lower()
    blocked = _blocked_doctypes_setting()
    if low in blocked or "*" in blocked:
        return False
    if _is_raven(doctype, meta):
        return False
    try:
        if not frappe.has_permission(doctype, ptype, user=user):
            return False
    except Exception:
        return False
    operation = "update" if ptype == "write" else ptype
    if not operation_allowed(doctype, operation, user=user):
        return False
    return True


def ensure_allowed_doctype(doctype, ptype="read", user=None):
    doctype = _norm(doctype)
    if not doctype:
        frappe.throw("DocType is required.", frappe.ValidationError)
    try:
        exists = bool(frappe.db.exists("DocType", doctype))
    except Exception:
        exists = False
    if not exists:
        resolved = resolve_doctype(doctype, user=user)
        if resolved:
            doctype = _norm(resolved.get("name"))
            exists = True
    if not exists:
        frappe.throw("Document type not found: " + doctype, frappe.ValidationError)
    if not is_doctype_allowed(doctype, ptype, user=user):
        if _protected_reason(doctype):
            frappe.throw(PROTECTED_MSG.format(doctype), frappe.PermissionError)
        frappe.throw(NO_PERM_MSG.format(doctype), frappe.PermissionError)
    return doctype


def _protected_reason(doctype):
    low = _norm(doctype).lower()
    blocked = _blocked_doctypes_setting()
    if low in blocked or "*" in blocked:
        return True
    try:
        if _is_raven(doctype):
            return True
    except Exception:
        pass
    return False


def _rule_blank(value):
    value = _norm(value).lower()
    return value in ("", "*")


def _rule_text(value):
    return _norm(value).strip().lower()


def _rule_match(value, pattern):
    if _rule_blank(pattern):
        return True
    return _rule_text(value) == _rule_text(pattern)


def _app_for_doctype(doctype):
    if not doctype:
        return ""
    try:
        app_name, _module = app_and_module(doctype)
        return app_name or ""
    except Exception:
        return ""


def _row_get(row, key, default=""):
    if isinstance(row, dict):
        return row.get(key, default)
    return getattr(row, key, default)


def _subject_match(row, user, role_matches):
    rule_user = _norm(_row_get(row, "user"))
    rule_role = _norm(_row_get(row, "role"))
    user_name = _norm(user)
    if rule_user and _rule_text(rule_user) != _rule_text(user_name):
        return False
    if rule_role and _rule_text(rule_role) not in role_matches:
        return False
    return True


def _operation_tokens(value):
    if isinstance(value, list | tuple | set):
        raw = list(value)
    elif isinstance(value, str):
        text = value.strip()
        if not text:
            return set()
        if text == "*":
            return {"*"}
        try:
            decoded = json.loads(text)
            if isinstance(decoded, list):
                raw = decoded
            else:
                raw = text.replace("\n", ",").replace(";", ",").split(",")
        except Exception:
            raw = text.replace("\n", ",").replace(";", ",").split(",")
    else:
        raw = []
    return {_rule_text(v) for v in raw if _norm(v)}


def _operation_allow_only(doctype, operation, user, app_name, role_matches, operation_names, settings):
    try:
        rows = settings.get("access_rules") or []
    except Exception:
        rows = []
    if not rows:
        return True
    subject_rules = [row for row in rows if _subject_match(row, user, role_matches)]
    if not subject_rules:
        return True
    matching = []
    for row in subject_rules:
        if not _rule_match(app_name, _row_get(row, "app")):
            continue
        if not _rule_match(doctype, _row_get(row, "target_doctype")):
            continue
        matching.append(row)
    if not matching:
        return False
    for row in matching:
        allowed = _operation_tokens(_row_get(row, "allowed_operations"))
        if "*" in allowed:
            return True
        if operation_names & allowed:
            return True
    return False


def operation_allowed(doctype="", operation="", user=None, app=None, role=None):
    """Q agent restriction; can only deny, never grant Frappe access."""
    operation = _rule_text(operation)
    if not operation:
        return True
    if not user:
        user = frappe.session.user
    try:
        roles = list(frappe.get_roles(user) or [])
    except Exception:
        roles = []
    role_matches = {_rule_text(r) for r in roles if _norm(r)}
    if _norm(role):
        role_matches.add(_rule_text(role))
    app_name = _norm(app) if app is not None else _app_for_doctype(doctype)
    try:
        settings = frappe.get_single("Q Agent Settings")
    except Exception:
        settings = {}
    operation_names = {operation}
    if operation == "bulk_update":
        operation_names.add("update")
    if operation == "bulk_create":
        operation_names.add("create")
    if operation == "update":
        operation_names.add("bulk_update")
    if operation == "create":
        operation_names.add("bulk_create")
    try:
        blocked_rows = settings.get("blocked_operations") or []
    except Exception:
        blocked_rows = []
    for row in blocked_rows:
        rule_operation = _rule_text(_row_get(row, "operation"))
        if rule_operation not in operation_names:
            continue
        if not _rule_blank(_row_get(row, "user")) and _rule_text(_row_get(row, "user")) != _rule_text(user):
            continue
        if not _rule_blank(_row_get(row, "role")) and _rule_text(_row_get(row, "role")) not in role_matches:
            continue
        if not _rule_match(app_name, _row_get(row, "app")):
            continue
        if not _rule_match(doctype, _row_get(row, "target_doctype")):
            continue
        return False
    return _operation_allow_only(doctype, operation, user, app_name, role_matches, operation_names, settings)


def action_allowed_doctype(doctype, user=None):
    doctype = _norm(doctype)
    if not doctype:
        return False, "DocType is required."
    try:
        if not frappe.db.exists("DocType", doctype):
            return False, "Document type not found: " + doctype
    except Exception:
        return False, "Document type not found: " + doctype
    meta = frappe.get_meta(doctype)
    if not is_doctype_allowed(doctype, "read", user=user):
        if _protected_reason(doctype):
            return False, PROTECTED_MSG.format(doctype)
        return False, NO_PERM_MSG.format(doctype)
    if int(meta.issingle or 0):
        return False, PROTECTED_MSG.format(doctype)
    mod = cstr(meta.module or "")
    if mod in ACTION_BLOCKED_MODULES:
        return False, PROTECTED_MSG.format(doctype)
    if doctype in ACTION_BLOCKED_DOCTYPES:
        return False, PROTECTED_MSG.format(doctype)
    return True, ""
