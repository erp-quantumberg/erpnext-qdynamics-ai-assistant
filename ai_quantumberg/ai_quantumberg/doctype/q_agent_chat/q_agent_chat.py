import frappe
from frappe.model.document import Document


class QAgentChat(Document):
    def before_insert(self):
        if not self.user:
            self.user = frappe.session.user

    def on_trash(self):
        files = frappe.get_all(
            'File',
            filters={'attached_to_doctype': 'Q Agent Chat', 'attached_to_name': self.name},
            pluck='name',
        )
        for name in files:
            try:
                frappe.delete_doc('File', name, force=True)
            except Exception:
                pass
