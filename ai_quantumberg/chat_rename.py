import frappe
from frappe.utils import cstr
from ai_quantumberg.permissions import require_allowed
from ai_quantumberg.qagent_safe import safe_boundary


@frappe.whitelist(methods=['POST'])
@safe_boundary
def rename_chat(name=None, title=None, **kwargs):
    require_allowed()
    doc = frappe.get_doc('Q Agent Chat', name)
    if doc.owner != frappe.session.user:
        frappe.throw('You do not have access to this chat.', frappe.PermissionError)
    value = cstr(title or '').strip()
    if not value:
        frappe.throw('The chat title cannot be empty.')
    doc.title = value[:80]
    doc.save()
    frappe.db.commit()
    return {'ok': True, 'title': doc.title}
