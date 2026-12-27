"""Construct calibrated layouts for the published BioFabric staircase glyph."""

from math import isclose


FRAME = [0, 0, 176, 534]
COLUMN_STEP = 855 / 78
SQUARE_SIZE = COLUMN_STEP * .4
ROW_STEP = 15.23665591961568


def slot(position, origin, step):
    value = (position - origin) / step
    nearest = round(value)
    return nearest if isclose(value, nearest, abs_tol=1e-7) else None


def valid_staircase(record):
    head = record['headY']
    edges = record['edges']
    rows = {slot(edge['leafY'], head, ROW_STEP) for edge in edges}
    columns = {slot(edge['x'], edges[0]['x'], COLUMN_STEP) for edge in edges}
    return ((record['columnStep'], record['squareSize']) == (COLUMN_STEP, SQUARE_SIZE)
            and not rows.intersection({None, 0}) and None not in columns and len(rows) == len(columns) == len(edges))


def sample_staircase(record, rng):
    count = len(record['edges'])
    slots = sorted(rng.sample(range(min(12, count + 3)), count))
    left = FRAME[2] / 2 - (slots[0] + slots[-1]) * COLUMN_STEP / 2 + rng.uniform(-5, 5)
    first_row = rng.uniform(13, 18)
    head, *leaves = rng.sample(range(34), count + 1)
    record.update(headY=first_row + head * ROW_STEP, columnStep=COLUMN_STEP, squareSize=SQUARE_SIZE,
                  edges=[{'x': left + column * COLUMN_STEP, 'leafY': first_row + leaf * ROW_STEP}
                         for column, leaf in zip(slots, leaves, strict=True)])


def valid_hatched_connector(record):
    upper, lower = record['anchors']
    edges = record['edges']
    if not 2 <= lower-upper <= 6 or not edges or len(edges) % 2:
        return False
    spans = [set(), set()]
    for index, edge in enumerate(edges):
        side = index % 2
        anchor = record['anchors'][side]
        if anchor not in edge:
            return False
        span = edge[1] if edge[0] == anchor else edge[0]
        if not upper < span < lower or span in spans[side]:
            return False
        spans[side].add(span)
    return spans[0] == spans[1]


def sample_hatched_connector(record, rng):
    upper = rng.randint(0, 2)
    lower = upper + rng.randint(2, 6)
    spans = rng.sample(range(upper+1, lower), rng.randint(1, lower-upper-1))
    second_order = rng.sample(spans, len(spans))
    record.update(anchors=[upper,lower],
                  edges=[edge for start, end in zip(spans, second_order, strict=True)
                         for edge in ([upper,start], [end,lower])])
