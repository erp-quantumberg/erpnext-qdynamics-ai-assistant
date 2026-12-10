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
            'public/css/q_agent.css',
            'hooks.py',
        ]
        for relative in required:
            self.assertTrue(os.path.exists(os.path.join(app_root, relative)), relative)
        self.assertTrue(os.path.exists(set_build.SETTINGS_JS))
        self.assertTrue(os.path.exists(set_build.PAGE_JS))
        self.assertTrue(os.path.exists(set_build.BUILD_JSON))
        self.assertTrue(set_build.check())


if __name__ == '__main__':
    unittest.main()
