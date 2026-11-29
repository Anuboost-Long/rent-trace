from datetime import timedelta

from django.db.models import Count
from django.db.models.functions import TruncWeek

WEEKS = 12


def week_starts(today):
    """The Mondays of the last WEEKS weeks, oldest first, ending with this week."""
    this_monday = today - timedelta(days=today.weekday())
    return [this_monday - timedelta(weeks=back) for back in range(WEEKS - 1, -1, -1)]


def weekly_counts(rows, timestamp_field, starts):
    """How many rows have `timestamp_field` in each week that begins on one of `starts`."""
    per_week = {
        entry["week"].date(): entry["total"]
        for entry in rows.filter(**{f"{timestamp_field}__date__gte": starts[0]})
        .order_by()
        .annotate(week=TruncWeek(timestamp_field))
        .values("week")
        .annotate(total=Count("id"))
    }
    return [per_week.get(start, 0) for start in starts]
