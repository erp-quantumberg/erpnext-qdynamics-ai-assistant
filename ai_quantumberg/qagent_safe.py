import re
import frappe

PROTECTED_MSG = "Q agent is not allowed to open {0} (protected)"


def _s(value, default=""):
    if value is None:
        return default
    if isinstance(value, str):
        return value
    try:
        return str(value)
    except Exception:
        return default


def safe_strip(value, default=""):
    return _s(value, default).strip()


def safe_lower(value, default=""):
    return _s(value, default).lower()


class QAgentError(Exception):
    def __init__(self, message, retry=False):
        self.message = _s(message, "Something went wrong. Please try again.")
        self.retry = bool(retry)
        super().__init__(self.message)


def _strip_html(text):
    text = _s(text)
    text = re.sub(r"<[^>]*>", "", text)
    text = text.replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"')
    return text.strip()


def map_error(exc):
    if isinstance(exc, QAgentError):
        return exc.message[:300], exc.retry
    name = type(exc).__name__
    raw = _strip_html(_s(exc))
    if not raw:
        raw = name
    low = raw.lower()
    if name in ("RateLimitExceededError",) or "rate limit" in low or "429" in low:
        return "The AI provider's limit was reached. Wait a minute, or change the model or key in Q Agent Settings.", True
    if name == "PermissionError" or "not permitted" in low or "do not have permission" in low:
        return (raw[:300] or "You do not have permission."), False
    if name == "DoesNotExistError":
        return (raw[:300] or "Not found."), False
    if name == "DuplicateEntryError" or "duplicate" in low:
        return (raw[:300] or "A duplicate entry already exists."), False
    if name == "LinkExistsError" or "linked with" in low:
        return (raw[:300] or "This document is linked to other documents."), False
    if name == "LinkValidationError" or "could not find" in low:
        return (raw[:300] or "A linked document was not found."), False
    if name in ("MandatoryError",):
        return (raw[:300] or "A required field is missing."), False
    if name == "ValidationError":
        return (raw[:300] or "Validation failed."), False
    return "Something went wrong. Please try again.", False


def safe_boundary(fn):
    def wrapper(*args, **kwargs):
        try:
            result = fn(*args, **kwargs)
        except QAgentError as e:
            _clear_messages()
            msg = e.message[:300]
            return {"ok": False, "error": msg, "message": msg, "retry": e.retry}
        except Exception as e:
            name = type(e).__name__
            known = ("PermissionError", "ValidationError", "MandatoryError", "DoesNotExistError",
                     "LinkValidationError", "DuplicateEntryError", "LinkExistsError", "RateLimitExceededError")
            if name in known:
                msg, retry = map_error(e)
                _clear_messages()
                return {"ok": False, "error": msg, "message": msg, "retry": retry}
            ref = None
            try:
                tb = frappe.get_traceback(with_context=False)
                log_doc = frappe.log_error(title="Q Agent error", message=tb)
                ref = getattr(log_doc, "name", None)
            except Exception:
                ref = None
            _clear_messages()
            msg = "Something went wrong. Please try again."
            if ref:
                msg = msg + " (ref: " + _s(ref) + ")"
            return {"ok": False, "error": msg, "retry": True}
        _clear_messages()
        return result
    wrapper.__name__ = getattr(fn, "__name__", "wrapper")
    return wrapper


def _clear_messages():
    try:
        frappe.clear_messages()
    except Exception:
        pass
