"""Check source-backed relations across categories, links and cyclic axes."""

from functools import partial
import math

from contract_biofabric_guard import sample_hatched_connector, sample_staircase, valid_hatched_connector, valid_staircase
from contract_composition_guards import unit_distribution
from contract_motion_guard import sample_motion_network, valid_motion_network
from contract_stress_guard import sample_stress_kite, valid_stress_kite
from contract_tender_guard import sample_tender_axes, valid_tender_axes


def valid_stage_columns(record, fields, total):
    sectors = record['sectors']
    return all(abs(sum(sector[field] for sector in sectors) - total) <= 1e-6 for field in fields)


def sample_stage_columns(record, rng, fields, total):
    sectors = record['sectors']
    for field in fields:
        weights = unit_distribution([sector[field] / total for sector in sectors])
        for sector, weight in zip(sectors, weights, strict=True):
            sector[field] = total * weight


def valid_single_observation(record):
    return sum(sector['percent'] == 100 for sector in record['sectors']) == 1


def sample_single_observation(record, rng):
    if not valid_single_observation(record):
        winner = rng.randrange(len(record['sectors']))
        for index, sector in enumerate(record['sectors']):
            sector['percent'] = 100 if index == winner else 0


def valid_shared_lengths(record):
    return not record['shared'] or record['sourceLength'] == record['targetLength']


def sample_shared_lengths(record, rng):
    if record['shared']:
        record['targetLength'] = record['sourceLength']


def valid_graph_links(record):
    count = len(record['nodes'])
    return all(0 <= index < count for edge in record['links'] for index in edge)


def sample_graph_links(record, rng):
    count = len(record['nodes'])
    for edge in record['links']:
        edge[:] = [index if index < count else rng.randrange(count) for index in edge]


def axis_angle(axis):
    x, y = axis['direction']
    return math.atan2(y, x)


def valid_circular_axes(record):
    axes = record['axes']
    if any(not any(axis['direction']) for axis in axes):
        return False
    angles = [axis_angle(axis) for axis in axes]
    steps = [(after - before) % math.tau for before, after in zip(angles, angles[1:] + angles[:1])]
    return all(steps) and math.isclose(sum(steps), math.tau, abs_tol=1e-9)


def sample_circular_axes(record, rng):
    axes = record['axes']
    origin = axis_angle(axes[0])
    axes.sort(key=lambda axis: (axis_angle(axis) - origin) % math.tau)


def valid_hotel_ratings(record):
    return any(record['weights']) and all(
        lower <= rating for lower, rating in zip(record['minimums'], record['ratings'], strict=True)
    )


def sample_hotel_ratings(record, rng):
    if not any(record['weights']):
        record['weights'][rng.randrange(len(record['weights']))] = 1
    for index, rating in enumerate(record['ratings']):
        if record['minimums'][index] > rating:
            record['minimums'][index] = rng.uniform(0, rating)


def valid_workflow_plan(record):
    return len(record['parallel']) <= record['steps']


def sample_workflow_plan(record, _rng):
    del record['parallel'][record['steps']:]

def valid_wheel_edges(record):
    count = record['nodeCount']
    return len(record['nodeOccurrence']) <= count and all(
        0 <= start < count and 0 <= end < count and start != end
        for field in ('edges', 'baselineEdges') for start, end, _ in record[field]
    )


def sample_wheel_edges(record, rng):
    count = record['nodeCount']
    del record['nodeOccurrence'][count:]
    for field in ('edges', 'baselineEdges'):
        for edge in record[field]:
            if edge[0] >= count or edge[1] >= count or edge[0] == edge[1]:
                edge[:2] = rng.sample(range(count), 2)


def valid_click_ring(record):
    outer = record['outerRadius']
    return not outer or not any(record['clickShares']) or record['innerRadius'] < outer


def sample_click_ring(record, rng):
    if not valid_click_ring(record):
        record['innerRadius'] = rng.random() * record['outerRadius']


def valid_radar_band(record):
    band = record['band']
    return band is None or all(low <= high for low, high in zip(band['minimum'], band['maximum'], strict=True))


def sample_radar_band(record, _rng):
    if band := record['band']:
        for i, bounds in enumerate(zip(band['minimum'], band['maximum'], strict=True)):
            band['minimum'][i], band['maximum'][i] = sorted(bounds)


DELTA_MARK_FIELDS = {
    'bar': {'x', 'width', 'baseline', 'scale'},
    'slope': {'center', 'length', 'thickness'},
}


def valid_delta_mark(record):
    mark = record['mark']
    return mark.keys() == DELTA_MARK_FIELDS[mark['kind']] | {'kind'}


def sample_delta_mark(record, _rng):
    mark = record['mark']
    record['mark'] = {field: value for field, value in mark.items()
                      if field == 'kind' or field in DELTA_MARK_FIELDS[mark['kind']]}


def valid_paired_arcs(record):
    sectors = record['sectors']
    return (all(s['start'] < s['end'] and s['inner'] < s['outer'] for s in sectors)
            and all(before['end'] <= after['start'] for before, after in zip(sectors, sectors[1:])))


def sample_paired_arcs(record, rng):
    sectors = record['sectors']
    if not valid_paired_arcs(record):
        cuts = sorted([rng.uniform(1, 310) for _ in range(5)] + [rng.uniform(1, 359)])
        for index, sector in enumerate(sectors):
            sector['start'], sector['end'] = cuts[2 * index:2 * index + 2]
            if sector['inner'] >= sector['outer']:
                sector['outer'] = rng.uniform(sector['inner'] + .001, 160)


def valid_location_slots(record):
    return all(0 <= member['end'] - member['start'] < 360 for member in record['members'])


def sample_location_slots(record, rng):
    for member in record['members']:
        if not 0 <= member['end'] - member['start'] < 360:
            member['end'] = rng.uniform(member['start'], min(280, member['start'] + 359.999))


def valid_speed_range(record):
    speed = record.get('speedRange')
    if speed is None:
        return True
    low, high = speed['range']
    first, third = speed['quartiles']
    return (low <= first <= third <= high
            and all(speed[name][0] <= speed[name][1] for name in ('rangeRadii', 'quartileRadii')))


def sample_speed_range(record, _rng):
    if speed := record.get('speedRange'):
        low, first, third, high = sorted([*speed['range'], *speed['quartiles']])
        speed['range'] = [low, high]
        speed['quartiles'] = [first, third]
        for name in ('rangeRadii', 'quartileRadii'):
            speed[name].sort()


REL_MAP_STATS = ('mean', 'lower', 'upper')


def valid_relmap_stats(record):
    missing = [record[name] is None for name in REL_MAP_STATS]
    return all(missing) or not any(missing)


def sample_relmap_stats(record, rng):
    if record['mean'] is None:
        record['lower'] = record['upper'] = None
        return
    lower, upper = (record[key] if record[key] is not None else rng.uniform(-1, 1)
                    for key in ('lower', 'upper'))
    record['lower'], record['upper'] = sorted((lower, upper))


def valid_matrix_bounds(row):
    record = row['record']
    rows = len(record['matrix'])
    columns = len(record['matrix'][0]) if rows else 0
    return all(layer['box'][2] <= columns and layer['box'][3] <= rows
               for layer in record['annotations'])


def sample_matrix_bounds(row, _rng):
    record = row['record']
    rows = len(record['matrix'])
    if rows < 2:
        record['annotations'] = []
    else:
        for layer in record['annotations']:
            layer['box'][3] = min(layer['box'][3], rows)


def valid_gaze_cells(record):
    slots = {(row['ring'], row['sector']) for row in record['cells']}
    return len(slots) == len(record['cells'])


def sample_gaze_cells(record, rng):
    slots, duplicates = set(), []
    for row in record['cells']:
        slot = row['ring'], row['sector']
        if slot in slots:
            duplicates.append(row)
        slots.add(slot)
    if duplicates:
        available = [(ring, sector) for ring in range(20) for sector in range(36)
                     if (ring, sector) not in slots]
        for row, (ring, sector) in zip(duplicates, rng.sample(available, len(duplicates)), strict=True):
            row.update(ring=ring, sector=sector)


MATCHPAD_STYLES = {
    'scrum': ('stick', 'refined', 'silhouette'),
    'lineout': ('contemporary', 'silhouette'),
    'phase-ball': ('poster', 'silhouette'),
}


def valid_matchpad_style(record):
    return record['illustration'] in MATCHPAD_STYLES[record['event']]


def sample_matchpad_style(record, rng):
    if not valid_matchpad_style(record):
        record['illustration'] = rng.choice(MATCHPAD_STYLES[record['event']])


def valid_demowiz_guide_order(row):
    record = row['record']
    if record['kind'] != 'guide':
        return True
    first, second = record.get('timestamp'), record.get('nextTimestamp')
    return first is None or second is None or first <= second


def sample_demowiz_guide_order(row, _rng):
    if not valid_demowiz_guide_order(row):
        record = row['record']
        record['timestamp'], record['nextTimestamp'] = record['nextTimestamp'], record['timestamp']


REFERENCE_GUARDS = {
    'staging-comparison': (
        partial(valid_stage_columns, fields=('clinical', 'estimated'), total=1),
        partial(sample_stage_columns, fields=('clinical', 'estimated'), total=1),
    ),
    'staging-prediction': (
        partial(valid_stage_columns, fields=('percent',), total=100),
        partial(sample_stage_columns, fields=('percent',), total=100),
    ),
    'staging-observation': (valid_single_observation, sample_single_observation),
    'suggestive-structure': (valid_graph_links, sample_graph_links),
    'on-tube-star': (valid_circular_axes, sample_circular_axes),
    'viscitr-hotel': (valid_hotel_ratings, sample_hotel_ratings),
    'workflow-plan': (valid_workflow_plan, sample_workflow_plan),
    'ranking-wheel': (valid_wheel_edges, sample_wheel_edges),
    'dropout-timeline': (valid_click_ring, sample_click_ring),
    'persistent-cluster-radar': (valid_radar_band, sample_radar_band),
    'motion-glyph': (valid_motion_network, sample_motion_network),
    'stress-kite': (valid_stress_kite, sample_stress_kite),
    'tender-spatial-diagram': (valid_tender_axes, sample_tender_axes),
    'value-delta': (valid_delta_mark, sample_delta_mark),
    'semiconlens-paired-arcs': (valid_paired_arcs, sample_paired_arcs),
    'smartadp-location': (valid_location_slots, sample_location_slots),
    'smartadp-dashboard': (valid_speed_range, sample_speed_range),
    'relmap': (valid_relmap_stats, sample_relmap_stats),
    'hipiler-matrix': (valid_matrix_bounds, sample_matrix_bounds),
    'speech-gaze': (valid_gaze_cells, sample_gaze_cells),
    'matchpad-pictogram': (valid_matchpad_style, sample_matchpad_style),
    'demowiz-action': (valid_demowiz_guide_order, sample_demowiz_guide_order),
    'biofabric-motif-staircase': (valid_staircase, sample_staircase),
    'biofabric-motif-hatched': (valid_hatched_connector, sample_hatched_connector),
}
for variant in ('condensed', 'rectangular', 'trapezoid'):
    REFERENCE_GUARDS[f'diffline-{variant}'] = (valid_shared_lengths, sample_shared_lengths)
