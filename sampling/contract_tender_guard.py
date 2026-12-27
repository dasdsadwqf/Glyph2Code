"""The Tender spatial diagram accepts normalized, nonincreasing spectra."""


def valid_tender_axes(record):
    return all(a == 1 and 1 >= b >= c >= 0 for a,b,c in (record['first'],record['second']))


def sample_tender_axes(record, _rng):
    for member in ('first','second'):
        record[member].sort(reverse=True)
