"""Constraints and deterministic construction for ordered numeric input."""

from datetime import date
import math


def strictly_increasing(values):
    return all(left < right for left, right in zip(values, values[1:]))


def nondecreasing(values):
    return all(left <= right for left, right in zip(values, values[1:]))


def nonincreasing(values):
    return all(left >= right for left, right in zip(values, values[1:]))


def check_nonincreasing_tuple(rule):
    if 'nonIncreasing' not in rule:
        return True
    items = rule['items']
    if (rule['nonIncreasing'] is not True or len(items) < 2
            or any(name in rule for name in ('strictlyIncreasing', 'orderedSpan', 'positiveSemidefinite2',
                                             'symmetricPositiveDefinite3', 'unitLength'))):
        return False
    first = items[0]
    return (first['type'] in ('integer', 'number') and not first.get('nullable')
            and all(item == first for item in items))


def check_strict_tuple(rule):
    if 'strictlyIncreasing' not in rule:
        return True
    items = rule['items']
    if rule['strictlyIncreasing'] is not True or len(items) < 2:
        return False
    first = items[0]
    same = all(item['type'] in ('integer', 'number') and not item.get('nullable')
               and (item['type'], item['min'], item['max']) == (first['type'], first['min'], first['max'])
               for item in items)
    return (same and (first['type'] != 'integer' or first['max'] - first['min'] + 1 >= len(items)))


def check_strict_array(rule):
    if 'strictlyIncreasing' not in rule:
        return True
    item = rule['items']
    return (rule['strictlyIncreasing'] is True
            and item['type'] in ('integer', 'number') and not item.get('nullable')
            and not any(name in rule for name in ('increasingKey', 'orderedKeys', 'nonOverlapping'))
            and (item['type'] != 'integer' or item['max'] - item['min'] + 1 >= rule['maxItems']))


def check_nondecreasing_array(rule):
    if 'nonDecreasing' not in rule:
        return True
    item = rule['items']
    return (rule['nonDecreasing'] is True
            and item['type'] in ('integer', 'number') and not item.get('nullable')
            and not any(name in rule for name in ('strictlyIncreasing', 'increasingKey',
                                                'orderedKeys', 'nonOverlapping')))


def strict_values(values, numeric_rule, rng, position):
    values = sorted(values)
    if strictly_increasing(values):
        return values
    lo, hi = numeric_rule['min'], numeric_rule['max']
    if numeric_rule['type'] == 'integer' and position is None:
        return sorted(rng.sample(range(lo, hi + 1), len(values)))
    evenly_spaced = [lo + (hi - lo) * i / (len(values) - 1) for i in range(len(values))]
    if numeric_rule['type'] == 'integer':
        return [round(value) for value in evenly_spaced]
    return evenly_spaced


def check_ordered_span(rule):
    if 'orderedSpan' not in rule:
        return True
    span, items = rule['orderedSpan'], rule['items']
    if (not isinstance(span, dict) or set(span) - {'min', 'max'} or len(items) != 2
            or rule.get('strictlyIncreasing')):
        return False
    if any(type(value) not in (int, float) or not math.isfinite(value) or value < 0 for value in span.values()):
        return False
    start, end = items
    minimum = span.get('min', 0)
    return (all(item['type'] in ('number', 'integer') and not item.get('nullable') for item in items)
            and (start['type'], start['min'], start['max']) == (end['type'], end['min'], end['max'])
            and minimum <= min(span.get('max', math.inf), start['max'] - start['min'])
            and (start['type'] != 'integer' or 'max' not in span or math.ceil(minimum) <= math.floor(span['max'])))


def valid_ordered_span(values, rule):
    if 'orderedSpan' not in rule:
        return True
    start, end = values
    minimum = rule['orderedSpan'].get('min', 0)
    return ((end > start if minimum > 0 else end >= start) and end >= start + minimum
            and end - start <= rule['orderedSpan'].get('max', math.inf))


def ordered_span_values(values, rule, rng, position):
    start, end = sorted(values)
    span, numeric = rule['orderedSpan'], rule['items'][0]
    minimum, maximum = span.get('min', 0), span.get('max')
    integer = numeric['type'] == 'integer'
    if minimum > 0 and (end <= start or end < start + minimum):
        if integer:
            lower = max(start + 1, math.ceil(start + minimum))
        else:
            lower = max(math.nextafter(start, math.inf), start + minimum)
        if lower > numeric['max']:
            start = numeric['min']
            lower = (max(start + 1, math.ceil(start + minimum)) if integer
                     else max(math.nextafter(start, math.inf), start + minimum))
        end = lower
    if maximum is not None and end - start > maximum:
        upper = start + maximum
        lower = start + minimum
        if integer:
            upper = math.floor(upper)
            lower = max(math.ceil(lower), start + int(minimum > 0))
            end = rng.randint(lower, upper) if position is None else round(lower + position * (upper - lower))
        else:
            if minimum > 0:
                lower = max(lower, math.nextafter(start, math.inf))
            end = rng.uniform(lower, upper) if position is None else lower + position * (upper - lower)
    return [start, end]


def check_non_overlap(rule):
    if 'nonOverlapping' not in rule:
        return True
    order, item = rule['nonOverlapping'], rule['items']
    if (not isinstance(order, dict) or set(order) - {'start', 'end', 'tolerance'}
            or not all(isinstance(order.get(name), str) for name in ('start', 'end'))
            or order['start'] == order['end'] or item['type'] != 'object' or item.get('nullable')):
        return False
    tolerance = order.get('tolerance', 0)
    if type(tolerance) not in (int, float) or not math.isfinite(tolerance) or tolerance < 0:
        return False
    fields = item['fields']
    ends = [fields.get(order[name], {}) for name in ('start', 'end')]
    return (all(field.get('type') == 'number' and not field.get('nullable') and not field.get('optional') for field in ends)
            and (ends[0]['min'], ends[0]['max']) == (ends[1]['min'], ends[1]['max']))


def valid_non_overlap(values, rule):
    if 'nonOverlapping' not in rule:
        return True
    order = rule['nonOverlapping']
    start, end, tolerance = order['start'], order['end'], order.get('tolerance', 0)
    return (all(item[start] < item[end] for item in values)
            and all(right[start] >= left[end] - tolerance for left, right in zip(values, values[1:])))


def assign_non_overlapping(values, rule, rng, position):
    order = rule['nonOverlapping']
    start, end = order['start'], order['end']
    numeric = rule['items']['fields'][start]
    bounds = strict_values([item[key] for item in values for key in (start, end)], numeric, rng, position)
    for i, item in enumerate(values):
        item[start], item[end] = bounds[2 * i:2 * i + 2]


def _is_iso_date(value):
    if not isinstance(value, str):
        return False
    try:
        return date.fromisoformat(value).isoformat() == value
    except ValueError:
        return False


def check_object_order(rule, required_keys):
    fields = rule['fields']
    if 'orderedKeys' in rule:
        names = rule['orderedKeys']
        if not required_keys(fields, names):
            return False
        ranges = set()
        for field in (fields[name] for name in names):
            if field['type'] == 'enum':
                known = [value for value in field['values'] if value is not None]
                if not all(map(_is_iso_date, known)):
                    return False
                if known:
                    ranges.add(('iso-date', tuple(sorted(known))))
            elif field['type'] in ('integer', 'number'):
                ranges.add((field['type'], field['min'], field['max']))
            else:
                return False
        if len(ranges) > 1:
            return False
    return all(isinstance(bound, dict) and set(bound) == {'when', 'field'}
               and required_keys(fields, [bound['when'], bound['field']])
               and all(fields[bound[key]]['type'] in ('integer', 'number') for key in ('when', 'field'))
               for bound in rule.get('requiresNonNull', ()))


def valid_object_order(value, rule):
    ordered = [value[name] for name in rule.get('orderedKeys', ()) if value[name] is not None]
    return (all(left <= right for left, right in zip(ordered, ordered[1:]))
            and all(value[bound['when']] in (None, 0) or value[bound['field']] is not None
                    for bound in rule.get('requiresNonNull', ())))


def assign_object_order(value, rule, sample_nonnull):
    for bound in rule.get('requiresNonNull', ()):
        required = bound['field']
        if value[bound['when']] not in (None, 0) and value[required] is None:
            value[required] = sample_nonnull(rule['fields'][required])
    names = [name for name in rule.get('orderedKeys', ()) if value[name] is not None]
    for name, item in zip(names, sorted(value[name] for name in names), strict=True):
        value[name] = item
