"""Reference constraints for ordered polygon boundaries and SkyLens axis scales."""

import math


def edges(points):
    return zip(points, (*points[1:], points[0]))


def cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def signed_double_area(points):
    return sum(a[0] * b[1] - a[1] * b[0] for a, b in edges(points))


def valid_finger_voronoi(record):
    points = record['hull']
    area = signed_double_area(points) / 2
    if abs(area) < 1e-10 or len(set(map(tuple, points))) != len(points):
        return False
    sites = record.get('sites', ())
    if len({(site['x'], site['y']) for site in sites}) != len(sites):
        return False
    sign = math.copysign(1, area)
    return all(sign * cross(a, b, p) >= -1e-7 for a, b in edges(points) for p in points)


def valid_gav_coverage(record):
    raw = record['polygon']
    points = [point for i, point in enumerate(raw) if not i or point != raw[i - 1]]
    if len(points) > 1 and points[0] == points[-1]:
        points.pop()
    if len(points) < 3 or not signed_double_area(points):
        return False
    segments = list(edges(points))
    for i, (a, b) in enumerate(segments):
        for c, d in segments[i + 2:]:
            if cross(a, b, c) * cross(a, b, d) < 0 and cross(c, d, a) * cross(c, d, b) < 0:
                return False
    return True


def draw_convex_boundary(count, width, height, rng):
    center = (rng.uniform(.39, .61) * width, rng.uniform(.39, .61) * height)
    radii = (rng.uniform(.14, .37) * width, rng.uniform(.14, .37) * height)
    division = math.tau / count
    direction = rng.choice((-1, 1))
    phase = rng.uniform(0, math.tau)
    points = []
    for i in range(count):
        angle = phase + direction * division * (i + rng.uniform(-.14, .14))
        points.append([center[0] + radii[0] * math.cos(angle), center[1] + radii[1] * math.sin(angle)])
    return points


def sample_finger_voronoi(record, rng):
    record['hull'] = draw_convex_boundary(len(record['hull']), 475, 410, rng)
    ids = [site['id'] for site in record['sites']]
    selected = record['selected']
    if not set(selected) <= set(ids):
        record['selected'] = rng.sample(ids, min(len(ids), len(selected)))


def sample_gav_coverage(record, rng):
    points = record['polygon']
    cx = sum(p[0] for p in points) / len(points)
    cy = sum(p[1] for p in points) / len(points)
    record['polygon'] = sorted(points, key=lambda point: math.atan2(point[1] - cy, point[0] - cx))
    if not valid_gav_coverage(record):
        record['polygon'] = draw_convex_boundary(len(points), 600, 650, rng)


def fits(value, bounds):
    return value is None or bounds[0] <= value <= bounds[1]


def axis_values_fit(values, axes, *, ranks=False):
    for axis, value in values.items():
        bounds = axes[axis]['rankRadius']['domain'] if ranks else axes[axis]['domain']
        if not fits(value, bounds):
            return False
    return True


def comparison_profiles(record):
    return [*([record['record']] if record['record'] is not None else []),
            *(record['options'].get('skylineProfiles') or ())]


def valid_skylens_radar(record):
    options = record['options']
    axes = options['axesById']
    for axis in axes.values():
        bins = axis['flow']['binEdges']
        if axis['domain'] != [bins[0], bins[-1]] or any(a >= b for a, b in zip(bins, bins[1:])):
            return False
    flow = options['flowRecords'] or ()
    if len({row['id'] for row in flow}) != len(flow) or any(not axis_values_fit(row['attrsByAxis'], axes) for row in flow):
        return False
    profiles = comparison_profiles(record)
    ids = {row['id'] for row in profiles}
    if len(ids) != len(profiles) or not ids <= options['profileColorsById'].keys():
        return False
    score_domain = options['scoreRadius']['domain']
    for row in profiles:
        score = row['score']
        if ((score is not None and (type(score) is not int or score < 0 or not fits(score, score_domain)))
                or not axis_values_fit(row['attrsByAxis'], axes)
                or not axis_values_fit(row['ranksByAxis'], axes, ranks=True)):
            return False
    if record['variant'] == 'exclusive-popup':
        by_id = options['recordById']
        for identifier in options['exclusiveIds'] or ():
            if identifier in ids:
                return False
            row = by_id.get(identifier)
            if row is not None and (row['id'] != identifier or not axis_values_fit(row['attrsByAxis'], axes)):
                return False
    return True


def resample_axis_values(values, axes, rng, *, ranks=False):
    for axis, value in values.items():
        bounds = axes[axis]['rankRadius']['domain'] if ranks else axes[axis]['domain']
        if not fits(value, bounds):
            values[axis] = rng.uniform(max(0, bounds[0]), min(10, bounds[1]))


def sample_skylens_radar(record, rng):
    options = record['options']
    axes = options['axesById']
    for axis in axes.values():
        bins = axis['flow']['binEdges']
        axis['domain'] = [bins[0], bins[-1]]
    alternatives = options['skylineProfiles'] or ()
    primary = record['record']
    available = [key for key in options['profileColorsById'] if primary is None or key != primary['id']]
    if alternatives:
        count = min(len(alternatives), len(available))
        options['skylineProfiles'] = [{**row, 'id': key} for row, key in
                                     zip(alternatives[:count], rng.sample(available, count), strict=True)]
    score_low, score_high = options['scoreRadius']['domain']
    for row in comparison_profiles(record):
        resample_axis_values(row['attrsByAxis'], axes, rng)
        resample_axis_values(row['ranksByAxis'], axes, rng, ranks=True)
        if not fits(row['score'], (score_low, score_high)):
            row['score'] = rng.randint(max(0, math.ceil(score_low)), min(20, math.floor(score_high)))
    for row in options['flowRecords'] or ():
        resample_axis_values(row['attrsByAxis'], axes, rng)
    for key, row in options['recordById'].items():
        row['id'] = key
        resample_axis_values(row['attrsByAxis'], axes, rng)
