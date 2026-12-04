import logging

import requests
from django.conf import settings

logger = logging.getLogger(__name__)

BATCH = 100
TIMEOUT_SECONDS = 5


def send(messages):
    """Posts messages to Expo and returns one ticket per message, in order.

    Returns an empty list when the call fails, so a push problem never reaches the caller.
    """
    headers = {"Accept": "application/json", "Content-Type": "application/json"}
    if settings.EXPO_ACCESS_TOKEN:
        headers["Authorization"] = f"Bearer {settings.EXPO_ACCESS_TOKEN}"
    tickets = []
    for start in range(0, len(messages), BATCH):
        batch = messages[start : start + BATCH]
        try:
            response = requests.post(
                settings.EXPO_PUSH_URL, json=batch, headers=headers, timeout=TIMEOUT_SECONDS
            )
            response.raise_for_status()
            tickets.extend(response.json().get("data", []))
        except Exception:
            logger.exception("Expo push of %s messages failed", len(batch))
            return []
    return tickets
