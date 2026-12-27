"""StressKite draws one complete source-supported representation per record."""


WALL_FIELDS = frozenset(('inner', 'outer'))
SINGLE_FIELDS = frozenset(('center', 'major', 'minor', 'zoom', 'bearing'))


def valid_stress_kite(record):
    return record.keys() in (WALL_FIELDS, SINGLE_FIELDS)


def sample_stress_kite(record, rng):
    if WALL_FIELDS | SINGLE_FIELDS <= record.keys():
        unused = rng.choice((WALL_FIELDS, SINGLE_FIELDS))
        for name in unused:
            del record[name]
