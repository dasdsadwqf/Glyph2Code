"""Feasible intersections from member marginals in two independently counted groups."""


def _required_type(rule, kind):
    return rule.get('type') == kind and not rule.get('nullable') and not rule.get('optional')


def _group_sizes(rule):
    if not _required_type(rule, 'object'):
        return None
    sizes = rule['fields'].get('groupSizes', {})
    counts = rule['fields'].get('counts', {})
    if (not _required_type(sizes, 'tuple') or len(sizes['items']) != 2
            or not _required_type(counts, 'array') or counts['minItems'] != 2 or counts['maxItems'] != 2
            or not _required_type(counts['items'], 'integer') or counts['items']['min'] != 0):
        return None
    totals = []
    for size in sizes['items']:
        if not _required_type(size, 'enum') or len(size['values']) != 1:
            return None
        value = size['values'][0]
        if type(value) is not int or not 0 < value <= counts['items']['max']:
            return None
        totals.append(value)
    return totals


def check_intersection_bounds(fields, rule):
    if (not isinstance(rule, dict) or set(rule) != {'members', 'joint', 'population'}
            or any(not isinstance(name, str) or name not in fields for name in rule.values())
            or len(set(rule.values())) != 3):
        return False
    members, joint, population = (fields[rule[name]] for name in ('members', 'joint', 'population'))
    group_sizes = _group_sizes(joint)
    return (group_sizes is not None and _required_type(members, 'array')
            and _group_sizes(members['items']) == group_sizes and _required_type(population, 'enum')
            and all(type(value) is int and value >= max(group_sizes) for value in population['values']))


def _intervals(members, sizes):
    if not members:
        return [(0, n) for n in sizes]
    bounds = []
    for index, size in enumerate(sizes):
        counts = [member['counts'][index] for member in members]
        lower = max(0, sum(counts) - (len(counts) - 1) * size)
        bounds.append((lower, min(counts)))
    return bounds


def valid_intersection_bounds(record, rule):
    members, joint, population = (record[rule[name]] for name in ('members', 'joint', 'population'))
    sizes, counts = joint['groupSizes'], joint['counts']
    if population < max(sizes) or sum(counts) > population:
        return False
    if any(member['groupSizes'] != sizes or any(n > size for n, size in zip(member['counts'], sizes, strict=True))
           for member in members):
        return False
    return all(lo <= count <= hi for count, (lo, hi) in zip(counts, _intervals(members, sizes), strict=True))


def sample_intersection_bounds(record, rule, rng):
    if valid_intersection_bounds(record, rule):
        return
    members, joint, population = (record[rule[name]] for name in ('members', 'joint', 'population'))
    sizes = joint['groupSizes']
    for member in members:
        for index, size in enumerate(sizes):
            if member['counts'][index] > size:
                member['counts'][index] = rng.randint(0, size)
    bounds = _intervals(members, sizes)
    if sum(lower for lower, _ in bounds) > population:
        return
    first = rng.randrange(2)
    second = 1 - first
    lo_first, hi_first = bounds[first]
    lo_second, hi_second = bounds[second]
    first_count = rng.randint(lo_first, min(hi_first, population - lo_second))
    joint['counts'][first] = first_count
    joint['counts'][second] = rng.randint(lo_second, min(hi_second, population - first_count))
