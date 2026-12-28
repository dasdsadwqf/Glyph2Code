"""Relational constraints shared by the audit and hidden-input sampler."""

from pathlib import Path
import json
from math import fsum, nextafter

from contract_maico_guards import REFERENCE_GUARDS as MAICO_GUARDS


_MATCHPAD_EVENTS = Path(__file__).with_name('matchpad-events.json')
_MATCHPAD_BADGES = {entry['id']: entry.get('values', ()) for entry in json.loads(_MATCHPAD_EVENTS.read_bytes())}


def _ganviz_truths(record):
    group = record['record']
    return {sample['truth'] for sample in group['samples']} if group and group['samples'] else set()


def _valid_ganviz(record):
    return record['mode'] != 'thumbnail' or len(_ganviz_truths(record)) <= 1


def _construct_ganviz(record, rng):
    if _valid_ganviz(record):
        return
    truth = rng.choice(sorted(_ganviz_truths(record)))
    for sample in record['record']['samples']:
        sample['truth'] = truth


def _valid_edit_history(record):
    aggregate = record['record']
    return not aggregate or all(
        editor['revisionCount'] != 0 or editor['representative'] is None
        for editor in aggregate['editors'] or ()
    )


def _construct_edit_history(record, _rng):
    aggregate = record['record']
    for editor in (aggregate['editors'] or ()) if aggregate else ():
        if editor['revisionCount'] == 0:
            editor['representative'] = None


def _valid_dicon(record):
    data, options = record['dataset'], record['options']
    rows = data['rows'] if data else None
    if not rows:
        return True
    domains = [feature['domain'] for feature in data['features']]
    for row in rows:
        if len(row['values']) != len(domains) or any(
            value is not None and not lower <= value <= upper
            for value, (lower, upper) in zip(row['values'], domains)
        ):
            return False
    if any(None in row['values'] for row in rows):
        return True
    if not any(value > bound[0] for row in rows for value, bound in zip(row['values'], domains)):
        return True
    moments = options['moments']
    if options['shape'] == 'moments' and (moments['kurtosis'] is None or moments['skew'] is None):
        return True
    row_ids = {row['id'] for row in rows}
    return all(item in row_ids for item in options['highlightedEntityIds'])


def _construct_dicon(record, rng):
    data = record['dataset']
    if not data or not data['rows']:
        return
    for row in data['rows']:
        for index, (value, feature) in enumerate(zip(row['values'], data['features'])):
            lower, upper = feature['domain']
            if value is not None and not lower <= value <= upper:
                row['values'][index] = rng.uniform(max(0, lower), min(1, upper))
    row_ids = {row['id'] for row in data['rows']}
    options = record['options']
    options['highlightedEntityIds'] = [item for item in options['highlightedEntityIds'] if item in row_ids]


def _hypnos_endpoint(end, table, level, source):
    x, y, width, height = table['box']
    side = x + width if source else x
    if level == 'table':
        return side, y + height / 2
    if level == 'row':
        rows = table['rows']
        return side, y + (rows.index(end['row']) + .5) * height / len(rows)
    columns = table['columns']
    return x + (columns.index(end['column']) + .5) * width / len(columns), y


def _valid_hypnos(record):
    tables = {table['id']: table for table in record['tables']}
    for table in tables.values():
        width = len(table['columns'])
        if (len(table['rows']) != len(table['cells']) or width != len(table['columnState'])
                or any(len(row) != width for row in table['cells'])):
            return False
    split = (min(t['box'][0] + t['box'][2] for t in tables.values())
             + max(t['box'][0] for t in tables.values())) / 2
    for link in record['links']:
        level, start, end = link['level'], link['from'], link['to']
        if (start is None and end is None) or (level == 'column' and (start is None or end is None)):
            return False
        points = []
        for endpoint, source in ((start, True), (end, False)):
            if endpoint is None:
                points.append(None)
                continue
            table = tables.get(endpoint['table'])
            if table is None or (level != 'table' and endpoint.get(level) not in table[level + 's']):
                return False
            points.append(_hypnos_endpoint(endpoint, table, level, source))
        if level == 'column':
            continue
        left, right = points
        if left is None:
            left = split, right[1]
        if right is None:
            right = split, left[1]
        # The benchmark fixes arrowPadding=16 to preserve the printed table view.
        if left == right or (level == 'table' and right[0] - left[0] <= 32):
            return False
    return True


def _construct_hypnos(record, rng):
    tables = {table['id']: table for table in record['tables']}
    for table in tables.values():
        width = len(table['columns'])
        height = len(table['rows'])
        table['cells'] = table['cells'][:height] + [[] for _ in range(max(0, height - len(table['cells'])))]
        for index, row in enumerate(table['cells']):
            table['cells'][index] = row[:width] + [
                rng.choice(('a', 'b', 'c', 'd', None)) for _ in range(max(0, width - len(row)))
            ]
        table['columnState'] = table['columnState'][:width] + [
            rng.choice(('normal', 'placeholder', 'deleted'))
            for _ in range(max(0, width - len(table['columnState'])))
        ]
    for link in record['links']:
        level = link['level']
        if link['from'] is None and (level == 'column' or link['to'] is None):
            link['from'] = {'table': 't0'}
        if link['to'] is None and level == 'column':
            link['to'] = {'table': 't1'}
        if level == 'table':
            continue
        for side in ('from', 'to'):
            end = link[side]
            if end is not None:
                choices = tables[end['table']][level + 's']
                if end.get(level) not in choices:
                    end[level] = rng.choice(choices)


def _positive_departments(record):
    return [item for item in record['departments'] if item['weight'] is not None and item['weight'] > 0]


def _valid_agent_vis(record):
    return record['agentCount'] != 1 or len(_positive_departments(record)) <= 1


def _construct_agent_vis(record, rng):
    if record['agentCount'] != 1:
        return
    known = _positive_departments(record)
    if len(known) > 1:
        selected = rng.choice(known)
        for department in known:
            if department is not selected:
                department['weight'] = 0


def _valid_matchpad_abstract(record):
    event, value = record['event'], record['value']
    return value is None or (event != 'phase-ball' and value in _MATCHPAD_BADGES[event])


def _valid_matchpad_metaphor(record):
    event, value = record['event'], record['value']
    return value is None or (event != 'referee' and value in _MATCHPAD_BADGES[event])


def _construct_matchpad_abstract(record, _rng):
    if not _valid_matchpad_abstract(record):
        record['value'] = None


def _construct_matchpad_metaphor(record, rng):
    if not _valid_matchpad_metaphor(record):
        record['value'] = None
    variant = rng.randrange(3)
    if variant == 0:
        record.pop('players', None)
    if variant < 2:
        record.pop('diagramStyle', None)


def _valid_finger_treemap(record):
    return record['area'] == 0 or any(weight > 0 for weight in record['weights'])


def _construct_finger_treemap(record, rng):
    if not _valid_finger_treemap(record):
        record['weights'][rng.randrange(len(record['weights']))] = 1


_PIXEL_DISTRIBUTIONS = ('distribution', 'selectedDistribution')
_PIXEL_MASS_ROUNDING = .0002 + 1e-12


def _unit_pixel_mass(cell):
    return abs(fsum(weight for _, weight in cell) - 1) <= _PIXEL_MASS_ROUNDING


def _valid_var_pixel(record):
    profile = record['profile']
    return all(not cell or _unit_pixel_mass(cell)
               for layer in _PIXEL_DISTRIBUTIONS for cell in profile[layer])


def _construct_var_pixel(record, _rng):
    profile = record['profile']
    for layer in _PIXEL_DISTRIBUTIONS:
        for index, cell in enumerate(profile[layer]):
            if not cell or _unit_pixel_mass(cell):
                continue
            mass = fsum(weight for _, weight in cell)
            profile[layer][index] = [[color, weight / mass] for color, weight in cell] if mass else []


def _valid_controversy_divergence(record):
    return any(rating > 0 for rating in record['ratings'])


def _valid_baobab_distribution(record):
    distribution = record['distribution']
    if distribution is None:
        return True
    count = len(distribution['baseline'])
    return all(len(row) == count for row in distribution['counts'])


def _construct_baobab_distribution(record, _rng):
    distribution = record['distribution']
    if distribution is None:
        return
    count = len(distribution['baseline'])
    for row in distribution['counts']:
        if len(row) < count:
            row.extend([row[-1]] * (count - len(row)))
        del row[count:]


def _valid_targetvue_behavior(record):
    return all(band[2] <= band[3] for band in record['bands'])


def _construct_targetvue_behavior(record, _rng):
    for band in record['bands']:
        band[3] = max(band[2], band[3])


def _valid_animated_edge(record):
    count = len(record['pattern'])
    frequency, speed = record['frequency'], record['speed']
    return (not count or not frequency or not speed
            or frequency / speed <= 4096 // count - 2)


def _construct_animated_edge(record, _rng):
    if not _valid_animated_edge(record):
        budget = 4096 // len(record['pattern']) - 2
        record['speed'] = nextafter(record['frequency'] / budget, 1)


def _valid_contovi_argumentation(record):
    return record['words'] > 0 or not any(record['stanceHits'])


def _construct_contovi_argumentation(record, _rng):
    if record['words'] == 0:
        record['stanceHits'] = [0] * len(record['stanceHits'])


def _valid_speech_distribution(record):
    distribution = record.get('positionDistribution')
    return distribution is None or any(item['weight'] > 0 for item in distribution['components'])


def _construct_speech_distribution(record, rng):
    if not _valid_speech_distribution(record):
        components = record['positionDistribution']['components']
        components[rng.randrange(len(components))]['weight'] = 1


def _valid_scalar_uncertainty(record):
    distribution = record['record']
    return (record['mode'] != 'unimodal' or distribution is None
            or sum(item['weight'] > 0 for item in (distribution['components'] or ())) <= 1)


def _construct_scalar_uncertainty(record, _rng):
    if not _valid_scalar_uncertainty(record):
        for item in record['record']['components'][1:]:
            item['weight'] = 0


def _valid_moba_tower(record):
    primary = record['record']['eventId']
    return all(entry['record']['eventId'] != primary for entry in record.get('companions', ()))


def _construct_moba_tower(record, _rng):
    if not _valid_moba_tower(record):
        primary = record['record']['eventId']
        record['companions'][0]['record']['eventId'] = 'example-2' if primary == 'example-1' else 'example-1'


def _valid_viscas_location(record):
    location = record['record']
    if location is None or location['totalEvents'] is None:
        return True
    bins, total = location['binCounts'], location['totalEvents']
    known = sum(value for value in bins if value is not None)
    return total >= known if None in bins else total == known


def _construct_viscas_location(record, _rng):
    if not _valid_viscas_location(record):
        location = record['record']
        location['totalEvents'] = sum(value for value in location['binCounts'] if value is not None)


def _valid_disk_arrow(record):
    return record['options']['zeroDirection'] == 'ignore' or all(any(vector) for vector in record['vectors'])


def _construct_disk_arrow(record, _rng):
    if not _valid_disk_arrow(record):
        record['options']['zeroDirection'] = 'ignore'


def _valid_bus_transfer_share(record):
    flow = record['record']['flow']
    if flow['kind'] != 'counts':
        return True
    route, total = flow['routeTransfers'], flow['totalTransfers']
    return route is None or total is None or route <= total


def _construct_bus_transfer_share(record, _rng):
    if not _valid_bus_transfer_share(record):
        flow = record['record']['flow']
        flow['routeTransfers'], flow['totalTransfers'] = flow['totalTransfers'], flow['routeTransfers']


def _valid_implicit_document_cluster(record):
    return any(record['record']['view']['light'])


def _construct_implicit_document_cluster(record, _rng):
    if not _valid_implicit_document_cluster(record):
        record['record']['view']['light'][2] = 1


REFERENCE_GUARDS = {
    **MAICO_GUARDS,
    'agent-vis-bars': (_valid_agent_vis, _construct_agent_vis),
    'agent-vis-radar': (_valid_agent_vis, _construct_agent_vis),
    'agent-vis-radial': (_valid_agent_vis, _construct_agent_vis),
    'animated-edge': (_valid_animated_edge, _construct_animated_edge),
    'baobab-attribute': (_valid_baobab_distribution, _construct_baobab_distribution),
    'baobab-node': (_valid_baobab_distribution, _construct_baobab_distribution),
    'bus-transfer-share': (_valid_bus_transfer_share, _construct_bus_transfer_share),
    'controversy-divergence': (_valid_controversy_divergence, None),
    'contovi-argumentation': (_valid_contovi_argumentation, _construct_contovi_argumentation),
    'dicon': (_valid_dicon, _construct_dicon),
    'disk-arrow': (_valid_disk_arrow, _construct_disk_arrow),
    'edit-history-aggregate': (_valid_edit_history, _construct_edit_history),
    'finger-treemap': (_valid_finger_treemap, _construct_finger_treemap),
    'ganviz-classification': (_valid_ganviz, _construct_ganviz),
    'hypnos': (_valid_hypnos, _construct_hypnos),
    'implicit-document-cluster': (_valid_implicit_document_cluster, _construct_implicit_document_cluster),
    'matchpad-abstract': (_valid_matchpad_abstract, _construct_matchpad_abstract),
    'matchpad-metaphor': (_valid_matchpad_metaphor, _construct_matchpad_metaphor),
    'moba-tower': (_valid_moba_tower, _construct_moba_tower),
    'scalar-uncertainty': (_valid_scalar_uncertainty, _construct_scalar_uncertainty),
    'speech-twin': (_valid_speech_distribution, _construct_speech_distribution),
    'targetvue-behavior': (_valid_targetvue_behavior, _construct_targetvue_behavior),
    'var-pixel': (_valid_var_pixel, _construct_var_pixel),
    'viscas-location': (_valid_viscas_location, _construct_viscas_location),
}
