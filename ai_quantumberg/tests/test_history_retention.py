import unittest
from unittest import mock

import frappe
from frappe.tests.utils import FrappeTestCase

from ai_quantumberg import hooks, maintenance


class TestHistoryRetention(FrappeTestCase):
    def test_chat_cutoff_uses_first_day_of_month(self):
        self.assertEqual(maintenance._chat_cutoff('2026-12-11'), '2026-12-01')
        self.assertEqual(maintenance._chat_cutoff('2026-02-28'), '2026-02-01')

    def test_monthly_cleanup_deletes_only_older_chats(self):
        queries = []
        pages = [['old-1', 'old-2'], []]

        def fake_get_all(*args, **kwargs):
            queries.append(kwargs)
            return pages.pop(0)

        with mock.patch.object(frappe, 'get_all', side_effect=fake_get_all):
            with mock.patch.object(frappe, 'delete_doc') as delete_doc:
                with mock.patch.object(frappe.db, 'commit'):
                    deleted = maintenance.clear_q_agent_chat_history('2026-12-11')

        self.assertEqual(deleted, 2)
        self.assertEqual(
            [call.args for call in delete_doc.call_args_list],
            [('Q Agent Chat', 'old-1'), ('Q Agent Chat', 'old-2')],
        )
        self.assertEqual(queries[0]['filters'], {'creation': ['<', '2026-12-01']})

    def test_monthly_cleanup_is_scheduled(self):
        self.assertIn(
            'ai_quantumberg.maintenance.clear_q_agent_chat_history',
            hooks.scheduler_events['cron']['0 0 1 * *'],
        )


if __name__ == '__main__':
    unittest.main()
