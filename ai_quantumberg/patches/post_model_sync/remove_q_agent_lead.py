import frappe


def execute():
    if frappe.db.exists('DocType', 'Q Agent Lead'):
        frappe.delete_doc('DocType', 'Q Agent Lead', force=True, ignore_permissions=True)
    frappe.db.sql_ddl('DROP TABLE IF EXISTS `tabQ Agent Lead`')
    frappe.db.delete('Comment', {'reference_doctype': 'Q Agent Lead'})
    frappe.db.commit()
