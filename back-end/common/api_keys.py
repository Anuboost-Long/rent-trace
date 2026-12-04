import re

from django.core.exceptions import ImproperlyConfigured

CLIENT_NAME = re.compile(r"[a-z0-9_-]+")


def parse_client_keys(raw: str) -> dict[str, str]:
    """`web:abc,mobile:def` becomes {"web": "abc", "mobile": "def"}. Names and keys must be unique."""
    keys: dict[str, str] = {}
    for entry in filter(None, (part.strip() for part in raw.split(","))):
        name, separator, key = entry.partition(":")
        if not (separator and key and CLIENT_NAME.fullmatch(name)):
            raise ImproperlyConfigured(
                "API_CLIENT_KEYS entries look like name:key (lowercase letters, digits, - or _ in the name)."
            )
        if name in keys or key in keys.values():
            raise ImproperlyConfigured("API_CLIENT_KEYS has a repeated name or key.")
        keys[name] = key
    return keys
