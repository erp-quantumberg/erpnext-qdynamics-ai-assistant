import unittest
from unittest import mock

from frappe.tests.utils import FrappeTestCase

from ai_quantumberg import frontend


class TestFrontendScope(FrappeTestCase):
    def settings(self, **overrides):
        values = {
            'frontend_title': 'Q agent',
            'frontend_company_name': 'Acme',
            'frontend_business_info': 'Acme sells blue widgets in Pune and offers installation.',
            'frontend_system_prompt': '',
            'frontend_unknown_reply': '',
        }
        values.update(overrides)
        return values

    def test_prompt_uses_business_information_as_only_factual_source(self):
        prompt = frontend._system_prompt(self.settings())
        self.assertIn('Acme sells blue widgets in Pune', prompt)
        self.assertIn(frontend.NO_ANSWER_TOKEN, prompt)
        self.assertIn('only from the approved Business Information', prompt)
        self.assertIn('Never use general knowledge', prompt)
        self.assertIn('unrelated to Acme', prompt)

    def test_missing_business_information_does_not_use_generic_knowledge(self):
        prompt = frontend._system_prompt(self.settings(frontend_business_info=''))
        self.assertNotIn('AI assistant platform for customer support', prompt)
        self.assertIn('No business information has been provided', prompt)
        self.assertIn(frontend.NO_ANSWER_TOKEN, prompt)

    def test_no_answer_token_returns_professional_default_reply(self):
        reply = frontend._scope_reply('  ' + frontend.NO_ANSWER_TOKEN + '  ', self.settings())
        self.assertIn("don't have reliable information", reply)
        self.assertIn('Acme', reply)
        self.assertNotIn(frontend.NO_ANSWER_TOKEN, reply)

    def test_custom_out_of_scope_reply_is_used(self):
        reply = frontend._scope_reply(
            frontend.NO_ANSWER_TOKEN,
            self.settings(frontend_unknown_reply='Please contact Acme support for that.'),
        )
        self.assertEqual(reply, 'Please contact Acme support for that.')

    def test_supported_reply_is_returned_unchanged(self):
        self.assertEqual(
            frontend._scope_reply('Acme sells blue widgets.', self.settings()),
            'Acme sells blue widgets.',
        )

    def test_chat_replaces_no_answer_token_with_fallback(self):
        with mock.patch.object(frontend, '_settings', return_value=self.settings()):
            with mock.patch.object(frontend, '_configured', return_value=True):
                with mock.patch.object(frontend, '_rate_ok', return_value=True):
                    with mock.patch.object(
                        frontend.qprovider,
                        'call_provider',
                        return_value={'text': frontend.NO_ANSWER_TOKEN},
                    ):
                        result = frontend.chat(message='What is the capital of France?')
        self.assertTrue(result['ok'])
        self.assertIn("don't have reliable information", result['reply'])
        self.assertNotIn(frontend.NO_ANSWER_TOKEN, result['reply'])


if __name__ == '__main__':
    unittest.main()
