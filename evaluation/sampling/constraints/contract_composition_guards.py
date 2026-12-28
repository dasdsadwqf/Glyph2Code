"""Cross-field input rules shared by the contracts and synthetic test sampler."""

import math


def normalized(values, tolerance):
    return abs(sum(values) - 1) <= tolerance


def unit_distribution(values):
    if normalized(values, 1e-12):
        return values
    total = sum(values)
    return [value / total for value in values] if total else [1 / len(values)] * len(values)


def valid_concept(record):
    sections = record['record']['documentSections']
    return not sections or max(sections) <= .8 * sum(sections)


def sample_concept(record, rng):
    sections = record['record']['documentSections']
    if not sections or valid_concept(record):
        return
    if len(sections) == 1:
        sections[0] = 0
        return
    peak = max(range(len(sections)), key=sections.__getitem__)
    other = rng.choice([index for index in range(len(sections)) if index != peak])
    sections[other] = max(sections[other], math.ceil(sections[peak] / 4))


def matrix_entries(matrix):
    return [value for row in matrix for value in row]


def valid_transition(record):
    return all(normalized(matrix_entries(matrix), 1e-8)
               for matrix in record['record']['transferMatrices'] or ())


def sample_transition(record, rng):
    for matrix in record['record']['transferMatrices'] or ():
        values = unit_distribution(matrix_entries(matrix))
        for index, row in enumerate(matrix):
            row[:] = values[index * 3:(index + 1) * 3]


def valid_compass(record):
    signal = record['signal']
    if record['mode'] == 'none':
        return signal is None
    return signal is not None and (record['mode'] != 'positive' or signal >= 0)


def sample_compass(record, rng):
    if record['mode'] == 'none':
        record['signal'] = None
    elif not valid_compass(record):
        record['signal'] = rng.uniform(0 if record['mode'] == 'positive' else -1, 1)


def valid_bubble(record):
    return (record['record']['groups'] is None
            or normalized([row['share'] for row in record['record']['groups']], 1e-6))


def sample_bubble(record, rng):
    groups = record['record']['groups']
    if groups:
        for group, share in zip(groups, unit_distribution([row['share'] for row in groups]), strict=True):
            group['share'] = share


def valid_noodles(record):
    members = record['record']['values'] if record['record'] is not None else None
    limit = record['options']['outerRankLimit']
    return members is None or limit is None or limit <= len(members)


def sample_noodles(record, rng):
    if not valid_noodles(record):
        record['options']['outerRankLimit'] = rng.randint(0, len(record['record']['values']))


def valid_ovis(record):
    return all(any(weight > 0 for _, weight in record[side]['density']) for side in ('left', 'right'))


def sample_ovis(record, rng):
    if rng.getrandbits(1):
        record.pop('riskThreshold', None)
    for side in ('left', 'right'):
        density = record[side]['density']
        if not any(weight > 0 for _, weight in density):
            rng.choice(density)[1] = rng.uniform(1, 6)


def ranked_probabilities(group, order):
    precedence = {event: index for index, event in enumerate(order)}
    return [sorted(row['probabilities'], key=lambda item: (-item['probability'], precedence[item['event']]))
            for row in group]


def prefix_options(ranked, options):
    return {(rank[0]['event'],) for rank in ranked} | {
        path for depth in range(2, options['maxAlternativeLevels'] + 2)
        for path in _visible_paths(ranked, depth, options['probabilityThreshold'])
    }


def _visible_paths(ranked, depth, threshold):
    candidates = {tuple(item['event'] for item in row[:depth]) for row in ranked}
    for path in candidates:
        if all(_prefix_visible(ranked, path[:step], threshold) for step in range(2, depth + 1)):
            yield path


def _prefix_visible(ranked, path, threshold):
    entries = [row[len(path) - 1]['probability'] for row in ranked
               if tuple(item['event'] for item in row[:len(path)]) == path]
    return sum(entries) / len(entries) >= threshold


def valid_prediction(record):
    group = record['record']['records']
    options = record['options']
    path = tuple(options.get('selectedPath') or ())
    if not group:
        return not path
    ranked = ranked_probabilities(sorted(group, key=lambda row: row['id']), options['categoryOrder'])
    if any(not normalized([item['probability'] for item in row], 1e-8) for row in ranked):
        return False
    return (all(row[0]['event'] == ranked[0][0]['event'] for row in ranked)
            and (not path or path in prefix_options(ranked, options)))


def sample_prediction(record, rng):
    group = record['record']['records']
    options = record['options']
    if not group:
        options['selectedPath'] = []
        return
    winner = rng.randrange(len(options['categoryOrder']))
    for row in group:
        probabilities = row['probabilities']
        values = unit_distribution([item['probability'] for item in probabilities])
        top = max(range(len(values)), key=values.__getitem__)
        values[top], values[winner] = values[winner], values[top]
        for item, value in zip(probabilities, values, strict=True):
            item['probability'] = value
    if options.get('selectedPath'):
        ranked = ranked_probabilities(group, options['categoryOrder'])
        paths = sorted(prefix_options(ranked, options))
        options['selectedPath'] = list(rng.choice(paths))


def forest_pairs(nodes, links):
    parents = dict(zip(nodes, nodes))

    def root(node):
        while node != parents[node]:
            node = parents[node]
        return node

    for a, b in links:
        if a in parents and b in parents:
            first, second = root(a), root(b)
            if first != second:
                parents[first] = second
                yield a, b


def valid_fingers(record):
    branches, links = record['branches'], record['links']
    positions = record['positions']
    if positions is not None and (len(positions) != len(branches) or len(set(positions)) != len(positions)):
        return False
    lookup = {branch['id']: branch for branch in branches}
    if any(branch['tip'] < branch['root'] or (branch['density'] is not None and
           (branch['density'][0]['offset'], branch['density'][-1]['offset']) != (0, 1))
           for branch in branches):
        return False
    for link in links:
        for endpoint in ('from', 'to'):
            branch = lookup.get(link[endpoint])
            if branch is None or not branch['root'] <= link[endpoint + 'Depth'] <= branch['tip']:
                return False
    return len(list(forest_pairs(lookup, ((link['from'], link['to']) for link in links)))) == len(links)


def sample_fingers(record, rng):
    branches = record['branches']
    for branch in branches:
        branch['tip'] = max(branch['tip'], branch['root'])
        if branch['density'] is not None:
            branch['density'][0]['offset'] = 0
            branch['density'][-1]['offset'] = 1
    if record['positions'] is not None:
        record['positions'] = rng.sample(range(0, 2200), len(branches))
    lookup = {branch['id']: branch for branch in branches}
    nodes = list(lookup)
    if len(record['selected']) > len(nodes):
        record['selected'] = rng.sample(nodes, len(nodes))
    possible = [(a, b) for index, a in enumerate(nodes) for b in nodes[index + 1:]]
    rng.shuffle(possible)
    links = []
    for template, (a, b) in zip(record['links'], forest_pairs(nodes, possible)):
        source, target = lookup[a], lookup[b]
        links.append({**template, 'from': a, 'to': b,
                      'fromDepth': rng.uniform(source['root'], source['tip']),
                      'toDepth': rng.uniform(target['root'], target['tip'])})
    record['links'] = links


REFERENCE_GUARDS = {
    'concept-eva-glyph': (valid_concept, sample_concept),
    'electronic-transition-lod': (valid_transition, sample_transition),
    'finger-linear': (valid_fingers, sample_fingers),
    'go-compass': (valid_compass, sample_compass),
    'inclusiviz-filter-bubble': (valid_bubble, sample_bubble),
    'noodles': (valid_noodles, sample_noodles),
    'ovis': (valid_ovis, sample_ovis),
    'prediction-rings': (valid_prediction, sample_prediction),
}
