import frappe


def _get_education_sidebar():
    name = frappe.db.exists('Workspace Sidebar', 'Education')
    if not name:
        return None
    return frappe.get_doc('Workspace Sidebar', name)


def ensure_q_agent_sidebar():
    doc = _get_education_sidebar()
    if not doc:
        return
    for row in doc.items:
        if row.link_to == 'q-agent' and row.link_type == 'Page':
            return
    insert_after = -1
    for i in range(len(doc.items)):
        row = doc.items[i]
        if row.label == 'Messages' and row.link_type == 'Page':
            insert_after = i
            break
    if insert_after < 0:
        for i in range(len(doc.items)):
            row = doc.items[i]
            if row.label == 'Dashboard' and row.link_type == 'Page':
                insert_after = i
                break
    if insert_after < 0:
        insert_after = 0
    new_row = doc.append('items', {})
    new_row.label = 'Q agent'
    new_row.link_type = 'Page'
    new_row.link_to = 'q-agent'
    new_row.type = 'Link'
    new_row.icon = 'bot'
    new_row.child = 0
    new_row.indent = 0
    new_row.collapsible = 1
    new_row.keep_closed = 0
    new_row.show_arrow = 0
    new_row.filters = '[]'
    new_row.display_depends_on = "frappe.user.has_role('System Manager') || frappe.user.has_role('Instructor') || frappe.user.has_role('Academics User') || frappe.user.has_role('Administrator')"
    rows = list(doc.items)
    moved = rows.pop()
    rows.insert(insert_after + 1, moved)
    doc.items = []
    for i in range(len(rows)):
        r = rows[i]
        nr = doc.append('items', {})
        nr.label = r.label
        nr.link_type = r.link_type
        nr.link_to = r.link_to
        nr.type = r.type
        nr.icon = r.icon
        nr.child = r.child or 0
        nr.indent = r.indent or 0
        nr.collapsible = r.collapsible if r.collapsible is not None else 1
        nr.keep_closed = r.keep_closed or 0
        nr.show_arrow = r.show_arrow or 0
        nr.filters = r.filters
        nr.url = r.url
        nr.route_options = r.route_options
        nr.navigate_to_tab = r.navigate_to_tab
        nr.display_depends_on = getattr(r, 'display_depends_on', None)
    for i in range(len(doc.items)):
        doc.items[i].idx = i + 1
    doc.save()
    frappe.db.commit()


def remove_q_agent_sidebar():
    doc = _get_education_sidebar()
    if not doc:
        return
    found = False
    for row in doc.items:
        if row.link_to == 'q-agent' and row.link_type == 'Page':
            found = True
            break
    if not found:
        return
    rows = []
    for row in doc.items:
        if row.link_to == 'q-agent' and row.link_type == 'Page':
            continue
        rows.append(row)
    doc.items = []
    for i in range(len(rows)):
        r = rows[i]
        nr = doc.append('items', {})
        nr.label = r.label
        nr.link_type = r.link_type
        nr.link_to = r.link_to
        nr.type = r.type
        nr.icon = r.icon
        nr.child = r.child or 0
        nr.indent = r.indent or 0
        nr.collapsible = r.collapsible if r.collapsible is not None else 1
        nr.keep_closed = r.keep_closed or 0
        nr.show_arrow = r.show_arrow or 0
        nr.filters = r.filters
        nr.url = r.url
        nr.route_options = r.route_options
        nr.navigate_to_tab = r.navigate_to_tab
        nr.display_depends_on = getattr(r, 'display_depends_on', None)
    for i in range(len(doc.items)):
        doc.items[i].idx = i + 1
    doc.save()
    frappe.db.commit()
