import frappe
from frappe.utils import cstr, get_first_day, getdate, nowdate

BATCH_SIZE = 200


def _chat_cutoff(today=None):
    return cstr(get_first_day(getdate(today or nowdate())))


def clear_q_agent_chat_history(today=None):
    cutoff = _chat_cutoff(today)
    deleted = 0
    while True:
        names = frappe.get_all(
            'Q Agent Chat',
            filters={'creation': ['<', cutoff]},
            pluck='name',
            order_by='creation asc',
            limit_page_length=BATCH_SIZE,
        )
        if not names:
            break
        removed = 0
        for name in names:
            try:
                frappe.delete_doc(
                    'Q Agent Chat', name, ignore_permissions=True, force=True
                )
                deleted += 1
                removed += 1
            except Exception:
                frappe.log_error(
                    frappe.get_traceback(),
                    'Q agent chat cleanup failed: ' + cstr(name),
                )
        frappe.db.commit()
        if not removed:
            break
    return deleted
