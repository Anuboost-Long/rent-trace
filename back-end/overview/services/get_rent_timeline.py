from calendar import monthrange
from datetime import date
from decimal import Decimal

from django.db.models import Prefetch
from django.utils import timezone

from properties.services.shared.queries import live_properties
from tenancies.models import Tenancy, TenancyStatus, TenancyTermChange, TermChangeStatus
from tenancies.services.shared.terms import PERIODS_PER_YEAR

COUNTED_STATUSES = (TenancyStatus.PENDING, TenancyStatus.ACTIVE, TenancyStatus.ENDED)


def get_rent_timeline(*, user, months_back, months_forward, today=None):
    today = today or timezone.localdate()
    tenancies = _tenancies_with_changes(user)
    months = [
        _month_figures(tenancies, year, month, today)
        for year, month in _months_around(today, months_back, months_forward)
    ]
    return {"months": months}


def _tenancies_with_changes(user):
    applied = TenancyTermChange.objects.filter(
        status=TermChangeStatus.APPLIED, deleted_at__isnull=True
    ).order_by("decided_at", "id")
    return list(
        Tenancy.objects.live()
        .in_properties(live_properties(user))
        .filter(status__in=COUNTED_STATUSES)
        .prefetch_related(Prefetch("term_changes", queryset=applied, to_attr="applied_changes"))
    )


def _months_around(today, months_back, months_forward):
    first = today.year * 12 + today.month - 1 - months_back
    return [divmod(index, 12) for index in range(first, first + months_back + months_forward + 1)]


def _month_figures(tenancies, year, zero_based_month, today):
    month = zero_based_month + 1
    days_in_month = monthrange(year, month)[1]
    first, last = date(year, month, 1), date(year, month, days_in_month)
    total, running = Decimal(0), 0
    for tenancy in tenancies:
        share = _share_of_month(tenancy, first, last, days_in_month)
        rent = _monthly_rent(tenancy, _last_active_day(tenancy, last))
        if share > 0 and rent > 0:
            total += rent * share
            running += 1
    return {
        "month": f"{year}-{month:02d}",
        "rent": total.quantize(Decimal("0.01")),
        "tenancies": running,
        "is_forecast": (year, month) > (today.year, today.month),
    }


def _last_active_day(tenancy, last):
    return min(last, tenancy.end_date) if tenancy.end_date else last


def _share_of_month(tenancy, first, last, days_in_month):
    start = max(first, tenancy.start_date)
    end = _last_active_day(tenancy, last)
    return Decimal(max((end - start).days + 1, 0)) / days_in_month


def _monthly_rent(tenancy, day):
    amount, frequency = _rent_before_any_change(tenancy)
    for change in tenancy.applied_changes:
        if change.decided_at.date() <= day:
            amount, frequency = change.rent_amount, change.rent_frequency
    if amount is None or frequency not in PERIODS_PER_YEAR:
        return Decimal(0)
    return amount * PERIODS_PER_YEAR[frequency] / 12


def _rent_before_any_change(tenancy):
    if tenancy.applied_changes:
        first = tenancy.applied_changes[0]
        return first.from_rent_amount, first.from_rent_frequency
    return tenancy.rent_amount, tenancy.rent_frequency
