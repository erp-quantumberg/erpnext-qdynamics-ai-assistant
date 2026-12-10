import base64
import hashlib
import time

import frappe
from frappe.utils import cstr

from ai_quantumberg.permissions import require_allowed
from ai_quantumberg.qagent_safe import safe_boundary

LANGS = ("en-IN", "en-US", "hi-IN", "kn-IN", "ta-IN", "te-IN")
VOICES = {
    "en-IN": {"female": "en-IN-NeerjaNeural", "male": "en-IN-PrabhatNeural"},
    "en-US": {"female": "en-US-AriaNeural", "male": "en-US-GuyNeural"},
    "hi-IN": {"female": "hi-IN-SwaraNeural", "male": "hi-IN-MadhurNeural"},
    "kn-IN": {"female": "kn-IN-SapnaNeural", "male": "kn-IN-GaganNeural"},
    "ta-IN": {"female": "ta-IN-PallaviNeural", "male": "ta-IN-ValluvarNeural"},
    "te-IN": {"female": "te-IN-ShrutiNeural", "male": "te-IN-MohanNeural"},
}
MAX_TEXT = 700
CACHE_TTL = 1800
RATE_LIMIT = 60


def _s(value, default=""):
    return cstr(value or default).strip()


def _pick_voice(lang, gender):
    voices = VOICES.get(lang) or VOICES["en-IN"]
    if _s(gender).lower() == "male":
        return voices["male"]
    return voices["female"]


def _rate_limit():
    user = frappe.session.user or "Guest"
    bucket = "qagent_tts_rate:" + user + ":" + str(int(time.time() // 60))
    count = int(frappe.cache.get_value(bucket) or 0)
    if count >= RATE_LIMIT:
        frappe.throw("Too many voice requests. Please wait a minute.")
    frappe.cache.set_value(bucket, count + 1, expires_in_sec=120)


def _speak(text, voice):
    import edge_tts

    chunks = []
    for item in edge_tts.Communicate(
        text, voice, connect_timeout=10, receive_timeout=30
    ).stream_sync():
        if item.get("type") == "audio":
            chunks.append(item.get("data") or b"")
    data = b"".join(chunks)
    if not data:
        frappe.throw("Voice could not be generated. Please try again.")
    return data


@frappe.whitelist(methods=['POST'])
@safe_boundary
def synthesize(text=None, lang=None, gender=None, **kwargs):
    require_allowed()
    payload = _s(text)
    if not payload:
        return {"ok": False, "error": "There is nothing to speak."}
    code = _s(lang)
    if code not in LANGS:
        code = "en-IN"
    payload = payload[:MAX_TEXT]
    voice = _pick_voice(code, gender)
    digest = hashlib.sha256((voice + "|" + payload).encode("utf-8")).hexdigest()
    cache_key = "qagent_tts:" + digest
    cached = frappe.cache.get_value(cache_key)
    if cached:
        return {"ok": True, "audio": cached, "mime": "audio/mpeg", "voice": voice, "cached": 1}
    _rate_limit()
    encoded = base64.b64encode(_speak(payload, voice)).decode("ascii")
    frappe.cache.set_value(cache_key, encoded, expires_in_sec=CACHE_TTL)
    return {"ok": True, "audio": encoded, "mime": "audio/mpeg", "voice": voice}
