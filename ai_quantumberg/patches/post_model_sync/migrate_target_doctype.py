import frappe

TABLES = [
    ("tabQ Agent Blocked DocType", "Q Agent Blocked DocType"),
    ("tabQ Agent Blocked Field", "Q Agent Blocked Field"),
    ("tabQ Agent Blocked Operation", "Q Agent Blocked Operation"),
    ("tabQ Agent Access Rule", "Q Agent Access Rule"),
]


def execute():
    for table_name, row_type in TABLES:
        if not frappe.db.table_exists(table_name[3:]):
            continue
        try:
            columns = list(frappe.db.get_db_table_columns(table_name) or [])
        except Exception:
            columns = []
        if not columns:
            try:
                columns = [row[0] for row in frappe.db.sql("SHOW COLUMNS FROM `" + table_name + "`")]
            except Exception:
                columns = []
        if "target_doctype" not in columns:
            continue
        if "doctype" not in columns:
            continue
        frappe.db.sql(
            """
            UPDATE `{table}`
            SET `target_doctype` = `doctype`
            WHERE (`target_doctype` IS NULL OR `target_doctype` = '')
              AND `doctype` IS NOT NULL
              AND `doctype` <> ''
              AND LOWER(`doctype`) <> LOWER(%s)
            """.format(table=table_name),
            (row_type,),
        )
    frappe.db.commit()
