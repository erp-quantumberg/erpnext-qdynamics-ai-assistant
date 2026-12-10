import frappe
from frappe.model.document import Document
from urllib.parse import urlparse

from ai_quantumberg.provider import provider_config


def _validated_base_url(url):
    url = (url or '').strip()
    if not url:
        return ''
    parsed = urlparse(url)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc:
        frappe.throw('Base URL must start with http:// or https://')
    return url.rstrip('/')


def _has_api_key(doc):
    if doc.api_key:
        return True
    if not doc.is_new():
        try:
            value = doc.get_password('api_key', raise_exception=False)
        except Exception:
            value = None
        if value:
            return True
    return False


class QAgentSettings(Document):
    def validate(self):
        self.base_url = _validated_base_url(self.base_url)
        config = provider_config(self.provider)
        if self.provider == 'OpenAI Compatible' and not self.base_url:
            frappe.throw('Base URL is required for OpenAI Compatible.')
        if config['key_required'] and not _has_api_key(self):
            frappe.throw('API key is required for this provider.')

    def on_update(self):
        try:
            from ai_quantumberg.permissions import clear_settings_cache
            clear_settings_cache()
        except Exception:
            pass
