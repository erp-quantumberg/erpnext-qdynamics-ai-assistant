import os
import unittest

import frappe
from frappe.exceptions import ValidationError
from frappe.tests.utils import FrappeTestCase

from ai_quantumberg import provider as qprovider
from ai_quantumberg.ai_quantumberg.doctype.q_agent_settings.q_agent_settings import _validated_base_url
from ai_quantumberg.api import _is_configured
from ai_quantumberg.qa_tools import set_build
from ai_quantumberg.qagent_safe import map_error


def config(**overrides):
    settings = {
        'enabled': 1,
        'provider': 'OpenAI',
        'model': 'test-model',
        'api_key': 'test-key',
        'base_url': '',
        'max_tokens': 2000,
    }
    settings.update(overrides)
    return settings


class TestProductionReadiness(FrappeTestCase):
    def test_configuration_requires_enabled_model_key_and_resolvable_base_url(self):
        self.assertTrue(_is_configured(config()))
        self.assertFalse(_is_configured(config(enabled=0)))
        self.assertFalse(_is_configured(config(model='')))
        self.assertFalse(_is_configured(config(api_key='')))
        self.assertFalse(_is_configured(config(provider='Unknown provider', api_key='')))
        self.assertFalse(_is_configured(config(provider='OpenAI Compatible', base_url='', api_key='x')))
        self.assertTrue(_is_configured(config(provider='OpenAI Compatible', base_url='http://localhost:1234/v1', api_key='x')))
        self.assertTrue(_is_configured(config(provider='Ollama (local)', api_key='')))
        self.assertTrue(_is_configured(config(provider='Ollama (local)', api_key='', base_url='http://localhost:11434/v1')))

    def test_provider_registry_and_required_keys(self):
        providers = qprovider.provider_names()
        self.assertIn('OpenAI', providers)
        self.assertIn('Anthropic', providers)
        self.assertIn('OpenAI Compatible', providers)
        self.assertIn('Ollama (local)', providers)
        self.assertIn('LM Studio (local)', providers)
        self.assertTrue(qprovider.key_required('OpenAI'))
        self.assertFalse(qprovider.key_required('Ollama (local)'))
        self.assertFalse(qprovider.key_required('LM Studio (local)'))

    def test_base_url_validation(self):
        self.assertEqual(_validated_base_url(' https://example.com/v1/ '), 'https://example.com/v1')
        self.assertEqual(_validated_base_url('http://localhost:1234/v1'), 'http://localhost:1234/v1')
        self.assertEqual(_validated_base_url(''), '')
        for bad in ('javascript:alert(1)', 'file:///etc/passwd', 'ftp://example.com', 'not-a-url', '/v1'):
            with self.assertRaises(ValidationError):
                _validated_base_url(bad)

    def test_unknown_errors_are_not_exposed(self):
        message, retry = map_error(Exception('secret-token-value'))
        self.assertEqual(message, 'Something went wrong. Please try again.')
        self.assertNotIn('secret-token-value', message)
        self.assertIs(retry, False)

    def test_build_version_covers_all_runtime_and_asset_files(self):
        app_root = set_build.APP
        self.assertTrue(os.path.isdir(app_root))
        required = [
            'public/js/q_agent_chat.js',
            'public/js/q_agent_launcher.js',
            'public/js/q_agent_voice.js',
            'public/js/q_agent_voice_ui.js',
            'public/js/q_agent_web_widget.js',
            'public/css/q_agent.css',
            'public/css/q_agent_web.css',
            'public/css/q_agent_web_tailwind.css',
            'frontend.py',
            'hooks.py',
            'web_widget.py',
        ]
        for relative in required:
            self.assertTrue(os.path.exists(os.path.join(app_root, relative)), relative)
        self.assertTrue(os.path.exists(set_build.SETTINGS_JS))
        self.assertTrue(os.path.exists(set_build.PAGE_JS))
        self.assertTrue(os.path.exists(set_build.BUILD_JSON))
        self.assertTrue(set_build.check())

    def test_web_widget_injection_and_scope(self):
        from ai_quantumberg import web_widget

        class FakeResponse:
            def __init__(self, body, ctype='text/html; charset=utf-8'):
                self.headers = {'Content-Type': ctype}
                self.direct_passthrough = False
                self.body = body

            def get_data(self, as_text=False):
                return self.body

            def set_data(self, data):
                self.body = data

        class FakeRequest:
            def __init__(self, path='/', method='GET'):
                self.path = path
                self.method = method

        html = '<html><body><div id="app"></div></body></html>'
        resp = FakeResponse(html)
        web_widget.inject_web_widget(response=resp, request=FakeRequest('/'))
        self.assertIn(web_widget.WIDGET_PATH, resp.body)
        self.assertIn('?v=' + web_widget.WIDGET_BUILD, resp.body)

        desk = FakeResponse(html)
        web_widget.inject_web_widget(response=desk, request=FakeRequest('/desk/sales'))
        self.assertEqual(desk.body, html)

        api = FakeResponse('{"ok": 1}', ctype='application/json')
        web_widget.inject_web_widget(response=api, request=FakeRequest('/'))
        self.assertEqual(api.body, '{"ok": 1}')

        once = FakeResponse(html)
        web_widget.inject_web_widget(response=once, request=FakeRequest('/'))
        first = once.body
        web_widget.inject_web_widget(response=once, request=FakeRequest('/'))
        self.assertEqual(once.body, first)
        self.assertEqual(once.body.count(web_widget.WIDGET_PATH), 1)

        had_session = hasattr(frappe.local, 'session')
        original = getattr(frappe.local, 'session', None)
        try:
            frappe.local.session = frappe._dict({'data': frappe._dict({'csrf_token': 'tok_123'}), 'user': 'Administrator'})
            with_token = FakeResponse(html)
            web_widget.inject_web_widget(response=with_token, request=FakeRequest('/'))
            self.assertIn('tok_123', with_token.body)
        finally:
            if had_session:
                frappe.local.session = original
            else:
                del frappe.local.session


if __name__ == '__main__':
    unittest.main()
