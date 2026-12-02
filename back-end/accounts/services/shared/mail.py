import threading

from django.core import mail
from django.db import connections, transaction


def send_after_commit(send, *args):
    transaction.on_commit(lambda: _deliver(send, args))


def _deliver(send, args):
    # Tests swap in an in-memory mailbox; sending there stays inline so a test can read it at once.
    if hasattr(mail, "outbox"):
        send(*args)
        return
    threading.Thread(target=_run, args=(send, args), daemon=True).start()


def _run(send, args):
    # Reaching the mail server takes seconds, so the reply must not wait for it.
    try:
        send(*args)
    finally:
        connections.close_all()
