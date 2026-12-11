import unittest
from unittest import mock

import frappe
from frappe.tests.utils import FrappeTestCase

from ai_quantumberg import frontend


class FakeDoc(dict):
    def __init__(self, *args, **kwargs):
        dict.__init__(self, *args, **kwargs)
        self.name = 'CRM-LEAD-2026-00099'
        self.saved = False
        self.inserted = False

    def __getattr__(self, key):
        if key in self:
            return self[key]
        raise AttributeError(key)

    def __setattr__(self, key, value):
        self[key] = value

    def append(self, field, row):
        self.setdefault(field, []).append(row)

    def save(self, **kwargs):
        self.saved = True

    def db_set(self, field, value, **kwargs):
        self[field] = value

    def insert(self, **kwargs):
        self.inserted = True


def lead_doc():
    return {
        'full_name': 'Asha Rao',
        'email': 'asha@example.com',
        'phone': '+919876543210',
        'topic': 'Request a Quote',
        'message': 'Please send pricing for 20 seats.',
        'session_id': 'session-1',
    }


class TestCrmLeadSync(FrappeTestCase):
    def test_split_name(self):
        self.assertEqual(frontend._split_name('Asha Rao'), ('Asha', 'Rao'))
        self.assertEqual(frontend._split_name('Asha Devi Rao'), ('Asha', 'Devi Rao'))
        self.assertEqual(frontend._split_name('Asha'), ('Asha', ''))
        self.assertEqual(frontend._split_name(''), ('', ''))

    def test_crm_note_includes_details_and_escapes_html(self):
        doc = lead_doc()
        doc['message'] = '<b>urgent</b> & ready'
        with mock.patch.object(frontend, 'get_url', return_value='https://example.com/'):
            note = frontend._crm_note(doc)
        self.assertIn('Asha Rao', note)
        self.assertIn('Request a Quote', note)
        self.assertIn('&lt;b&gt;urgent&lt;/b&gt; &amp; ready', note)
        self.assertNotIn('<b>urgent</b>', note)

    def test_sync_creates_native_lead_with_open_status(self):
        created = FakeDoc()
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(frappe.db, 'get_value', return_value=None):
                with mock.patch.object(frappe, 'get_doc', return_value=created) as get_doc:
                    with mock.patch.object(frontend, 'get_url', return_value='https://example.com/'):
                        name = frontend._sync_crm_lead(lead_doc())

        self.assertEqual(name, 'CRM-LEAD-2026-00099')
        self.assertTrue(created.inserted)
        payload = get_doc.call_args.args[0]
        self.assertEqual(payload['doctype'], 'Lead')
        self.assertEqual(payload['status'], 'Open')
        self.assertEqual(payload['naming_series'], 'CRM-LEAD-.YYYY.-')
        self.assertEqual(payload['lead_name'], 'Asha Rao')
        self.assertEqual(payload['first_name'], 'Asha')
        self.assertEqual(payload['last_name'], 'Rao')
        self.assertEqual(payload['email_id'], 'asha@example.com')
        self.assertEqual(payload['mobile_no'], '+919876543210')
        self.assertEqual(len(payload['notes']), 1)
        self.assertIn('Please send pricing', payload['notes'][0]['note'])

    def test_sync_appends_note_to_existing_lead(self):
        existing = FakeDoc({'email_id': '', 'mobile_no': '', 'phone': '', 'notes': []})
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(
                frappe.db, 'get_value', return_value='CRM-LEAD-2026-00042'
            ):
                with mock.patch.object(frappe, 'get_doc', return_value=existing):
                    with mock.patch.object(frontend, 'get_url', return_value='https://example.com/'):
                        name = frontend._sync_crm_lead(lead_doc())

        self.assertEqual(name, 'CRM-LEAD-2026-00042')
        self.assertTrue(existing.saved)
        self.assertEqual(len(existing['notes']), 1)
        self.assertEqual(existing['email_id'], 'asha@example.com')
        self.assertEqual(existing['mobile_no'], '+919876543210')

    def test_sync_failure_does_not_break_website_lead(self):
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(frappe.db, 'get_value', return_value=None):
                with mock.patch.object(frappe, 'get_doc', side_effect=Exception('boom')):
                    with mock.patch.object(frappe.db, 'rollback') as rollback:
                        with mock.patch.object(frappe, 'log_error') as log_error:
                            name = frontend._sync_crm_lead(lead_doc())

        self.assertEqual(name, '')
        rollback.assert_called_once()
        log_error.assert_called_once()

    def test_sync_skips_when_native_lead_doctype_is_missing(self):
        with mock.patch.object(frappe.db, 'exists', return_value=False):
            self.assertEqual(frontend._sync_crm_lead(lead_doc()), '')

    def test_sync_creates_frappe_crm_lead_with_website_source_and_new_status(self):
        created = FakeDoc()
        created.name = 'CRM-LEAD-2026-00099'
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(frappe.db, 'get_value', return_value=None):
                with mock.patch.object(frappe, 'get_doc', return_value=created) as get_doc:
                    with mock.patch.object(frontend, '_add_frappe_crm_note') as add_note:
                        name = frontend._sync_frappe_crm_lead(lead_doc())

        self.assertEqual(name, 'CRM-LEAD-2026-00099')
        payload = get_doc.call_args.args[0]
        self.assertEqual(payload['doctype'], 'CRM Lead')
        self.assertEqual(payload['naming_series'], 'CRM-LEAD-.YYYY.-')
        self.assertEqual(payload['first_name'], 'Asha')
        self.assertEqual(payload['last_name'], 'Rao')
        self.assertEqual(payload['email'], 'asha@example.com')
        self.assertEqual(payload['mobile_no'], '+919876543210')
        self.assertEqual(payload['phone'], '+919876543210')
        self.assertEqual(payload['source'], 'Website')
        self.assertEqual(payload['status'], 'New')
        self.assertNotIn('lead_owner', payload)
        self.assertEqual(created.get('lead_owner'), 'Administrator')
        add_note.assert_called_once()

    def test_sync_appends_note_to_existing_frappe_crm_lead(self):
        doc = lead_doc()
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(
                frappe.db, 'get_value', return_value='CRM-LEAD-2026-00042'
            ):
                with mock.patch.object(frappe, 'get_doc', side_effect=Exception('Should not insert')):
                    with mock.patch.object(frontend, '_add_frappe_crm_note') as add_note:
                        name = frontend._sync_frappe_crm_lead(doc)

        self.assertEqual(name, 'CRM-LEAD-2026-00042')
        add_note.assert_called_once_with('CRM-LEAD-2026-00042', doc)

    def test_frappe_crm_note_uses_topic_and_enquiry_content(self):
        created = FakeDoc()
        doc = lead_doc()
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(frappe, 'get_doc', return_value=created) as get_doc:
                with mock.patch.object(frontend, 'get_url', return_value='https://example.com/'):
                    frontend._add_frappe_crm_note('CRM-LEAD-2026-00042', doc)

        payload = get_doc.call_args.args[0]
        self.assertEqual(payload['doctype'], 'FCRM Note')
        self.assertEqual(payload['title'], 'Request a Quote')
        self.assertEqual(payload['reference_doctype'], 'CRM Lead')
        self.assertEqual(payload['reference_docname'], 'CRM-LEAD-2026-00042')
        self.assertIn('Please send pricing', payload['content'])

    def test_lead_notification_messages_include_customer_name_and_topic(self):
        doc = lead_doc()
        doc['full_name'] = 'Asha Rao'
        doc['topic'] = 'Book a Demo'
        self.assertEqual(frontend._lead_notification_message(doc), 'Asha Rao has Book A Demo')
        doc['topic'] = 'Contact Sales'
        self.assertEqual(frontend._lead_notification_message(doc), 'Asha Rao wants to contact sales')
        doc['topic'] = 'Connect with a Sales Associate'
        self.assertEqual(frontend._lead_notification_message(doc), 'Asha Rao wants to contact sales')
        doc['topic'] = 'Send Enquiry'
        self.assertEqual(frontend._lead_notification_message(doc), 'Asha Rao wants to send enquiry')

    def test_crm_notification_is_created_for_lead_owner(self):
        created = []
        doc = lead_doc()
        doc['topic'] = 'Book a Demo'
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(frappe.db, 'get_value', return_value='Administrator'):
                with mock.patch.object(
                    frappe, 'get_doc', side_effect=lambda payload: created.append(payload) or FakeDoc(payload)
                ):
                    with mock.patch.object(
                        frappe.utils, 'get_url_to_form', return_value='/desk/lead/CRM-LEAD-2026-00042'
                    ):
                        with mock.patch.object(frappe.db, 'commit'):
                            frontend._send_crm_notification(doc, 'CRM-LEAD-2026-00042')

        payload = created[0]
        self.assertEqual(payload['doctype'], 'Notification Log')
        self.assertEqual(payload['type'], 'Alert')
        self.assertEqual(payload['title'], 'Asha Rao has Book A Demo')
        self.assertEqual(payload['subject'], 'Asha Rao has Book A Demo')
        self.assertEqual(payload['document_type'], 'Lead')
        self.assertEqual(payload['document_name'], 'CRM-LEAD-2026-00042')
        self.assertEqual(payload['for_user'], 'Administrator')
        self.assertEqual(payload['link'], '/desk/lead/CRM-LEAD-2026-00042')
        self.assertIn('Please send pricing', payload['description'])

    def test_frappe_crm_notification_is_created_for_lead_owner(self):
        created = []
        doc = lead_doc()
        doc['topic'] = 'Book a Demo'
        with mock.patch.object(frappe.db, 'exists', return_value=True):
            with mock.patch.object(frappe.db, 'get_value', return_value='Administrator'):
                with mock.patch.object(
                    frappe, 'get_doc', side_effect=lambda payload: created.append(payload) or FakeDoc(payload)
                ):
                    with mock.patch.object(frappe.db, 'commit'):
                        frontend._send_frappe_crm_notification(doc, 'CRM-LEAD-2026-00042')

        payload = created[0]
        self.assertEqual(payload['doctype'], 'CRM Notification')
        self.assertEqual(payload['type'], 'Assignment')
        self.assertEqual(payload['notification_text'], 'Asha Rao has Book A Demo')
        self.assertIn('Please send pricing', payload['message'])
        self.assertEqual(payload['to_user'], 'Administrator')
        self.assertEqual(payload['from_user'], 'Administrator')
        self.assertEqual(payload['reference_doctype'], 'CRM Lead')
        self.assertEqual(payload['reference_name'], 'CRM-LEAD-2026-00042')
        self.assertEqual(payload['notification_type_doctype'], 'CRM Lead')
        self.assertEqual(payload['notification_type_doc'], 'CRM-LEAD-2026-00042')
        self.assertEqual(payload['read'], 0)

    def test_website_lead_saves_both_leads_and_sends_notifications(self):
        settings = {'frontend_enabled': 1}
        payload = {
            'full_name': 'Asha Rao',
            'email': 'asha@example.com',
            'phone': '+919876543210',
            'topic': 'Book a Demo',
            'message': 'Please show me the product.',
            'session': 'session-1',
        }
        with mock.patch.object(frontend, '_settings', return_value=settings):
            with mock.patch.object(frontend, '_rate_ok', return_value=True):
                with mock.patch.object(frappe, 'get_doc', side_effect=Exception('Unexpected extra insert')):
                    with mock.patch.object(
                        frontend, '_sync_crm_lead', return_value='CRM-LEAD-2026-00042'
                    ) as sync_desk:
                        with mock.patch.object(
                            frontend, '_sync_frappe_crm_lead', return_value='CRM-LEAD-2026-00043'
                        ) as sync_crm:
                            with mock.patch.object(frontend, '_send_crm_notification') as notify_desk:
                                with mock.patch.object(
                                    frontend, '_send_frappe_crm_notification'
                                ) as notify_crm:
                                    with mock.patch.object(
                                        frontend, '_send_whatsapp', return_value=(False, 'not configured')
                                    ):
                                        with mock.patch.object(frontend, '_notify_email') as notify_email:
                                            with mock.patch.object(frappe.db, 'commit'):
                                                result = frontend.lead(**payload)

        self.assertTrue(result['ok'])
        sync_desk.assert_called_once()
        sync_crm.assert_called_once()
        lead_doc_arg = sync_desk.call_args.args[0]
        self.assertEqual(lead_doc_arg['full_name'], 'Asha Rao')
        self.assertEqual(lead_doc_arg['topic'], 'Book a Demo')
        self.assertEqual(lead_doc_arg['source'], 'Website')
        self.assertNotIn('doctype', lead_doc_arg)
        sync_crm.assert_called_once_with(lead_doc_arg)
        notify_desk.assert_called_once_with(lead_doc_arg, 'CRM-LEAD-2026-00042')
        notify_crm.assert_called_once_with(lead_doc_arg, 'CRM-LEAD-2026-00043')
        notify_email.assert_called_once_with(settings, lead_doc_arg)

    def test_website_lead_fails_when_native_lead_cannot_be_saved(self):
        settings = {'frontend_enabled': 1}
        with mock.patch.object(frontend, '_settings', return_value=settings):
            with mock.patch.object(frontend, '_rate_ok', return_value=True):
                with mock.patch.object(frontend, '_sync_crm_lead', return_value=''):
                    result = frontend.lead(
                        full_name='Asha Rao',
                        email='asha@example.com',
                        topic='Book a Demo',
                    )

        self.assertFalse(result['ok'])
        self.assertIn('Could not save', result['error'])


if __name__ == '__main__':
    unittest.main()
