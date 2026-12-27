"""Record dependencies enforced by the existing reference adapters."""

from itertools import combinations
from math import cos, hypot, radians


def valid_tonal_harmony(record):
    return (not record['present'] or record['harmonicClass'] == 'diminished'
            or record['chordKey'] != 'indeterminate')


def sample_tonal_harmony(record, rng):
    if not valid_tonal_harmony(record):
        record['chordKey'] = rng.choice([None, *range(12)])


def valid_tax_input(record):
    return record['inputKind'] != 'record' or record['record'] is not None


def sample_tax_input(record, rng):
    if not valid_tax_input(record):
        record['inputKind'] = 'display-proxy'


def traffic_points(nodes):
    # The reference contract pins the normalized node field to a 120 × 119 panel.
    return {node['id']: (node['x'] * 120 + 1, node['y'] * 119 + 1) for node in nodes}


def directed_arrow(points, origin, tip):
    if origin not in points or tip not in points:
        return False
    return hypot(*(end - start for start, end in zip(points[origin], points[tip], strict=True))) >= 1e-8


def valid_traffic_graph(record):
    points = traffic_points(record['nodes'])
    return (len(points) == len(record['nodes'])
            and all(edge['from'] in points and edge['to'] in points for edge in record['links'])
            and all(directed_arrow(points, head['from'], head['tip']) for head in record['ends']))


def sample_traffic_graph(record, rng):
    points = traffic_points(record['nodes'])
    keys = list(points)
    if not keys:
        record['links'] = []
        record['ends'] = []
        return
    for edge in record['links']:
        if edge['from'] not in points or edge['to'] not in points:
            edge['from'], edge['to'] = rng.sample(keys, 2) if len(keys) >= 2 else (keys[0], keys[0])
    candidates = [(origin, tip) for origin, tip in combinations(keys, 2) if directed_arrow(points, origin, tip)]
    if not candidates:
        record['ends'] = []
        return
    for head in record['ends']:
        if not directed_arrow(points, head['from'], head['tip']):
            origin, tip = rng.choice(candidates)
            head['from'], head['tip'] = (origin, tip) if rng.getrandbits(1) else (tip, origin)


def popi_list_distances(record):
    for item in record['collaborators']:
        if record['hideUnmatched'] and not item['matched']:
            continue
        horizontal = cos(radians(item['bearing']))
        # The list has anchor x=80, scale=5, and marker x-radius=2.
        if horizontal < 0:
            yield item, (80 / 5 - 2) / -horizontal


def valid_popi_list(record):
    return all(item['distance'] <= bound + 1e-10 for item, bound in popi_list_distances(record))


def sample_popi_list(record, rng):
    for item, bound in popi_list_distances(record):
        if item['distance'] > bound:
            item['distance'] = rng.uniform(bound / 2, bound)


def protego_inner_offset_limit(node):
    # The two source-anchored segment rings have these outer minus inner ratios.
    ring_widths = (.526098 - .200433, .985079 - .570537)
    return ring_widths[node['hop'] - 1] + node.get('radialOffset', 0)


def protego_valid_edge(edge, nodes):
    start, end = edge
    return start != end and 0 <= start < nodes and 0 <= end < nodes


def valid_protego_segments(record):
    nodes = record['nodes']
    return (all(node.get('innerOffset', 0) <= protego_inner_offset_limit(node) + 1e-12 for node in nodes)
            and all(protego_valid_edge(edge, len(nodes)) for edge in record.get('edges', ())))


def sample_protego_segments(record, rng):
    nodes = record['nodes']
    for node in nodes:
        limit = protego_inner_offset_limit(node)
        if node.get('innerOffset', 0) > limit:
            node['innerOffset'] = rng.uniform(-.1, limit)
    if 'edges' in record:
        record['edges'] = [
            edge if protego_valid_edge(edge, len(nodes)) else rng.sample(range(len(nodes)), 2)
            for edge in record['edges'] if len(nodes) >= 2
        ]


def valid_network_pile(record):
    return record['category'] != 'neutral' or record['count'] == 1


def sample_network_pile(record, rng):
    if not valid_network_pile(record):
        record['count'] = 1


RASIPAM_CHANNELS = (('courtCell', 'position'), ('technique', 'technique'), ('heightLevel', 'secondary'))
RASIPAM_KNOWN_FREQUENCIES = ('at-most-20', '20-to-50', '50-to-99', '100')


def valid_rasipam_hit(row):
    record = row['record']
    return all((record[field] is None) == (record['frequencies'][band] == 'unknown')
               for field, band in RASIPAM_CHANNELS)


def sample_rasipam_hit(row, rng):
    record = row['record']
    for field, band in RASIPAM_CHANNELS:
        if record[field] is None:
            record['frequencies'][band] = 'unknown'
        elif record['frequencies'][band] == 'unknown':
            record['frequencies'][band] = rng.choice(RASIPAM_KNOWN_FREQUENCIES)


REFERENCE_GUARDS = {
    'tonal-harmony': (valid_tonal_harmony, sample_tonal_harmony),
    'tax-node': (valid_tax_input, sample_tax_input),
    'traffic-jam': (valid_traffic_graph, sample_traffic_graph),
    'popi-list': (valid_popi_list, sample_popi_list),
    'protego-segments': (valid_protego_segments, sample_protego_segments),
    'network-pile': (valid_network_pile, sample_network_pile),
    'rasipam-hit': (valid_rasipam_hit, sample_rasipam_hit),
}
