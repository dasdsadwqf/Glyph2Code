"""Legal-domain checks and constructive draws for tensor and projection inputs."""

import math


def covariance_psd(values):
    xx, xy, yy = values
    scale = max(abs(xx), abs(xy), abs(yy))
    if scale == 0:
        return True
    a, b, d = xx / scale, xy / scale, yy / scale
    return a >= 0 and d >= 0 and (a + d - math.hypot(a - d, 2 * b)) / 2 >= -1e-12


def matrix_spd(values):
    scale = max(abs(v) for row in values for v in row)
    if scale == 0:
        return False
    a, d, f = (values[i][i] / scale for i in range(3))
    b, c, e = (values[i][j] / scale for i, j in ((0, 1), (0, 2), (1, 2)))
    if any(abs(values[i][j] - values[j][i]) > scale * 1e-10 for i, j in ((0, 1), (0, 2), (1, 2))):
        return False
    determinant = math.fsum((a * d * f, 2 * b * c * e, -a * e * e, -d * c * c, -f * b * b))
    return a > 0 and a * d - b * b > 0 and determinant > 0


def valid_tuple_geometry(values, rule):
    if rule.get('positiveSemidefinite2'):
        return covariance_psd(values)
    if rule.get('symmetricPositiveDefinite3'):
        return matrix_spd(values)
    if unit := rule.get('unitLength'):
        return abs(math.hypot(*values) - 1) <= unit['tolerance']
    if 'maxMagnitude' in rule:
        maximum = rule['maxMagnitude']
        return math.hypot(*values) <= maximum * (1 + 1e-12)
    return True


def numeric_rule(rule):
    return rule['type'] == 'number' and not rule.get('nullable')


def tuple_length(rule, length):
    return rule['type'] == 'tuple' and not rule.get('nullable') and len(rule['items']) == length


def check_tuple_geometry(rule):
    kinds = {'positiveSemidefinite2', 'symmetricPositiveDefinite3', 'unitLength', 'maxMagnitude'} & rule.keys()
    if not kinds:
        return True
    if len(kinds) > 1:
        return False
    items = rule['items']
    if 'positiveSemidefinite2' in kinds:
        return (rule['positiveSemidefinite2'] is True and len(items) == 3 and all(map(numeric_rule, items))
                and all(items[i]['min'] >= 0 for i in (0, 2))
                and items[1]['min'] <= 0 <= items[1]['max'])
    if 'symmetricPositiveDefinite3' in kinds:
        if rule['symmetricPositiveDefinite3'] is not True or len(items) != 3:
            return False
        if not all(tuple_length(row, 3) and all(map(numeric_rule, row['items'])) for row in items):
            return False
        rows = [row['items'] for row in items]
        return (all(rows[i][i]['min'] > 0 for i in range(3))
                and all(rows[i][j] == rows[j][i] and rows[i][j]['min'] <= 0 <= rows[i][j]['max']
                        for i, j in ((0, 1), (0, 2), (1, 2))))
    if 'maxMagnitude' in kinds:
        maximum = rule['maxMagnitude']
        return (type(maximum) in (int, float) and math.isfinite(maximum) and maximum > 0
                and bool(items) and all(numeric_rule(item) and item['min'] <= 0 <= item['max'] for item in items))
    unit = rule['unitLength']
    return (isinstance(unit, dict) and set(unit) == {'solvedIndex', 'tolerance'}
            and type(unit['solvedIndex']) is int and 0 <= unit['solvedIndex'] < len(items)
            and numeric_rule(items[unit['solvedIndex']])
            and type(unit['tolerance']) in (int, float) and 0 <= unit['tolerance'] <= 1e-6
            and all(numeric_rule(item) or item['type'] == 'enum' and all(
                type(value) in (int, float) for value in item['values']
            ) for item in items))


def construct_tuple_geometry(values, rule):
    if rule.get('positiveSemidefinite2'):
        xx, xy, yy = values
        if xy:
            limits = rule['items'][1]
            bound = abs(limits['min' if xy < 0 else 'max'])
            values[1] = xy * min(1, math.sqrt(xx) * math.sqrt(yy) / bound)
    elif rule.get('symmetricPositiveDefinite3'):
        for i, j in ((0, 1), (0, 2), (1, 2)):
            values[j][i] = values[i][j]
        if not matrix_spd(values):
            # Preserve sampled diagonals and move the cross terms toward diagonal dominance.
            row_sizes = [sum(abs(v) for j, v in enumerate(row) if i != j) for i, row in enumerate(values)]
            factor = min(values[i][i] / (2 * size) for i, size in enumerate(row_sizes) if size)
            for i, j in ((0, 1), (0, 2), (1, 2)):
                values[i][j] = values[j][i] = values[i][j] * factor
    elif unit := rule.get('unitLength'):
        index = unit['solvedIndex']
        sign = -1 if values[index] < 0 else 1
        squared = sum(value * value for i, value in enumerate(values) if i != index)
        values[index] = sign * math.sqrt(max(0, 1 - squared))
    elif 'maxMagnitude' in rule:
        magnitude = math.hypot(*values)
        if magnitude > rule['maxMagnitude']:
            values = [value * (rule['maxMagnitude'] / magnitude) for value in values]
    return values


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def check_orthonormal_pairs(domain):
    used = set()
    fields = domain['fields']
    for pair in domain.get('orthonormalPairs', ()):
        if (not isinstance(pair, list) or len(pair) != 2 or not all(isinstance(name, str) for name in pair)
                or pair[0] == pair[1] or any(name not in fields or name in used for name in pair)):
            return False
        vectors = [fields[name] for name in pair]
        if any(vector.get('type') != 'tuple' or vector.get('nullable') or vector.get('optional') for vector in vectors):
            return False
        x, y = (vector['items'] for vector in vectors)
        if len(x) != len(y) or len(x) < 2 or not all(numeric_rule(item)
                and item['min'] == -1 and item['max'] == 1 for item in (*x, *y)):
            return False
        used.update(pair)
    return True


def valid_orthonormal_pairs(record, domain):
    for x_name, y_name in domain.get('orthonormalPairs', ()):
        x, y = record[x_name], record[y_name]
        if abs(math.hypot(*x) - 1) > 1e-6 or abs(math.hypot(*y) - 1) > 1e-6 or abs(dot(x, y)) > 1e-6:
            return False
    return True


def construct_orthonormal_pairs(record, domain):
    for x_name, y_name in domain.get('orthonormalPairs', ()):
        x, y = record[x_name], record[y_name]
        norm = math.hypot(*x)
        x = [value / norm for value in x] if norm else [1, *[0] * (len(x) - 1)]
        projection = dot(x, y)
        residual = [r - projection * q for q, r in zip(x, y, strict=True)]
        norm = math.hypot(*residual)
        if norm < 1e-8:
            pivot = min(range(len(x)), key=lambda i: abs(x[i]))
            residual = [(i == pivot) - x[pivot] * q for i, q in enumerate(x)]
            norm = math.hypot(*residual)
        record[x_name], record[y_name] = x, [value / norm for value in residual]
