import json
import frappe


def list_doctypes():
    candidates = [
        "Student",
        "Instructor",
        "Course",
        "Program",
        "Student Group",
        "Assessment Plan",
        "Assessment Result",
        "Student Attendance",
        "Fees",
        "Academic Year",
        "Academic Term",
        "Grading Scale",
        "Topic",
        "Program Enrollment",
        "Course Enrollment",
        "Assessment Criteria",
        "Student Attendance Tool",
        "Student Leave Application",
        "Fee Schedule",
        "Fee Structure",
        "Question",
    ]
    for d in candidates:
        print(d + "|" + str(bool(frappe.db.exists("DocType", d))))


def _noop():
    return "ok"

def check_sidebar():
    import frappe
    doc = frappe.get_doc('Workspace Sidebar', 'Education')
    found = []
    for row in doc.items:
        if row.label in ('Dashboard','Messages','Q agent','Home') or (row.link_to or '') == 'q-agent':
            found.append({'idx': row.idx, 'label': row.label, 'link_type': row.link_type, 'link_to': row.link_to, 'type': row.type, 'icon': row.icon, 'child': row.child, 'indent': row.indent, 'display_depends_on': row.display_depends_on})
    for r in found:
        print(r)
    # idempotency
    from ai_quantumberg.setup import ensure_q_agent_sidebar
    before = len(doc.items)
    ensure_q_agent_sidebar()
    doc2 = frappe.get_doc('Workspace Sidebar', 'Education')
    after = len(doc2.items)
    print('before=' + str(before) + ' after=' + str(after) + ' idempotent=' + str(before == after))
