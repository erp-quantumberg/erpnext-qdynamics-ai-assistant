import frappe

ALLOWED_ROLES = ['System Manager', 'Administrator', 'Instructor', 'Academics User']

NON_QUALIFYING_ROLES = ['Guest', 'All', 'Desk User', 'Student']

QAGENT_CACHE_KEY = 'q_agent_settings_cache'




def _allow_web_links(doc=None):
    try:
        rows = frappe.db.sql(
            "select value from `tabSingles` where `doctype`='Q Agent Settings' and `field`='allow_web_links'"
        )
        if not rows:
            return 1
    except Exception:
        pass
    value = getattr(doc, 'allow_web_links', 1) if doc is not None else 1
    if value is None:
        return 1
    return 1 if int(value or 0) == 1 else 0

def _settings_cached():
    cached = frappe.cache().get_value(QAGENT_CACHE_KEY)
    if cached is not None:
        return cached
    data = {'enabled': 0, 'allowed_roles': [], 'web': 1}
    try:
        doc = frappe.get_single('Q Agent Settings')
        data['enabled'] = int(doc.enabled or 0)
        data['web'] = _allow_web_links(doc)
        roles = []
        for row in (doc.get('allowed_roles') or []):
            r = (row.get('role') or '').strip()
            if r:
                roles.append(r)
        data['allowed_roles'] = roles
    except Exception:
        pass
    frappe.cache().set_value(QAGENT_CACHE_KEY, data, expires_in_sec=300)
    return data


def clear_settings_cache():
    try:
        frappe.cache().delete_value(QAGENT_CACHE_KEY)
    except Exception:
        pass


def is_allowed(user=None):
    if not user:
        user = frappe.session.user
    if not user or user == 'Guest':
        return False
    is_admin = (user == 'Administrator')
    if not is_admin:
        try:
            u = frappe.db.get_value('User', user, ['enabled', 'user_type'], as_dict=True)
        except Exception:
            return False
        if not u:
            return False
        if int(u.enabled or 0) != 1:
            return False
        if (u.user_type or '') != 'System User':
            return False
    try:
        roles = frappe.get_roles(user)
    except Exception:
        roles = []
    qualifying = [r for r in roles if r not in NON_QUALIFYING_ROLES]
    if not qualifying and not is_admin:
        return False
    settings = _settings_cached()
    allowed_roles = settings.get('allowed_roles') or []
    if allowed_roles:
        ok = False
        for r in allowed_roles:
            if r in roles:
                ok = True
                break
        if not ok:
            return False
    return True


def require_allowed():
    if not is_allowed():
        frappe.throw('You do not have access to Q agent.', frappe.PermissionError)


def is_manager(user=None):
    if not user:
        user = frappe.session.user
    if user == 'Administrator':
        return True
    roles = frappe.get_roles(user)
    if 'System Manager' in roles:
        return True
    return False


def boot_q_agent(bootinfo):
    try:
        settings = _settings_cached()
        allowed = is_allowed()
        enabled = bool(settings.get('enabled')) and allowed
        bootinfo.q_agent = {'allowed': bool(allowed), 'enabled': bool(enabled), 'web': bool(settings.get('web', 1)) and bool(enabled), 'uploads': bool(allowed)}
    except Exception:
        bootinfo.q_agent = {'allowed': False, 'enabled': False, 'web': False, 'uploads': False}


def q_agent_chat_query(user):
    if not user:
        user = frappe.session.user
    if is_manager(user):
        return ''
    safe_user = frappe.db.escape(user)
    return '`tabQ Agent Chat`.owner = {0}'.format(safe_user)


def q_agent_chat_has_permission(doc, user=None, permission_type=None):
    if not user:
        user = frappe.session.user
    if not is_allowed(user):
        return False
    if is_manager(user):
        return True
    if permission_type == 'create':
        return True
    if getattr(doc, 'owner', None) in (user, None, ''):
        return True
    return False
