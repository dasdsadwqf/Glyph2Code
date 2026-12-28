"""Validate and sample field limits whose ceiling is another value in the record."""

import math


def _rules_at(schema, path):
    if not path:
        return [schema]
    key, *rest = path
    kind = schema['type']
    if kind == 'object':
        fields = schema['fields']
        children = fields.values() if key == '*' else [fields[key]] if key in fields else []
    elif kind == 'tuple':
        items = schema['items']
        children = items if key == '*' else [items[key]] if type(key) is int and 0 <= key < len(items) else []
    elif kind == 'array' and key == '*':
        children = [schema['items']]
    else:
        children = []
    return [rule for child in children for rule in _rules_at(child, rest)]


def check_relative_caps(fields, caps):
    def path_valid(path, wildcard):
        return (isinstance(path, list) and bool(path)
                and all((type(key) is str and bool(key) and (wildcard or key != '*'))
                        or (type(key) is int and key >= 0) for key in path))

    def numeric(path, wildcard):
        if not path_valid(path, wildcard):
            return False
        rules = _rules_at({'type': 'object', 'fields': fields}, path)
        return bool(rules) and all(rule['type'] in ('number', 'integer') and rule['min'] >= 0 for rule in rules)

    if not isinstance(caps, (list, tuple)):
        return False
    for cap in caps:
        if (not isinstance(cap, dict) or set(cap) - {'paths', 'maxFrom', 'max', 'sum', 'zeroExact', 'skipUnknown', 'when'}
                or ('max' in cap) == ('maxFrom' in cap)
                or ('maxFrom' in cap and not numeric(cap['maxFrom'], False))
                or ('max' in cap and (type(cap['max']) not in (int, float) or not math.isfinite(cap['max']) or cap['max'] < 0))
                or not isinstance(cap.get('paths'), list) or not cap['paths']
                or not all(numeric(path, True) and path != cap.get('maxFrom') for path in cap['paths'])
                or len({tuple(path) for path in cap['paths']}) != len(cap['paths'])
                or any(type(cap.get(key, False)) is not bool for key in ('sum', 'zeroExact', 'skipUnknown'))):
            return False
        if 'when' in cap:
            guard = cap['when']
            if (not isinstance(guard, dict) or set(guard) != {'path', 'equals'} or not path_valid(guard['path'], False)):
                return False
            rules = _rules_at({'type': 'object', 'fields': fields}, guard['path'])
            if len(rules) != 1 or rules[0]['type'] != 'enum' or not any(
                type(option) is type(guard['equals']) and option == guard['equals'] for option in rules[0]['values']
            ):
                return False
    return True


def _at(record, path):
    for key in path:
        if isinstance(record, dict):
            record = record.get(key)
        elif isinstance(record, list) and type(key) is int and key < len(record):
            record = record[key]
        else:
            return None
    return record


def _slots(value, schema, path):
    key, *rest = path
    if isinstance(value, dict) and schema['type'] == 'object':
        entries = ((name, schema['fields'][name]) for name in (value if key == '*' else (key,)) if name in value)
    elif isinstance(value, list) and schema['type'] in ('array', 'tuple'):
        indices = range(len(value)) if key == '*' else (key,) if type(key) is int and key < len(value) else ()
        entries = ((i, schema['items'] if schema['type'] == 'array' else schema['items'][i]) for i in indices)
    else:
        return
    for name, item in entries:
        if rest:
            yield from _slots(value[name], item, rest)
        else:
            yield value, name, item


def _limits(record, fields, caps):
    root = {'type': 'object', 'fields': fields}
    for cap in caps:
        guard = cap.get('when')
        if guard and _at(record, guard['path']) != guard['equals']:
            continue
        maximum = cap['max'] if 'max' in cap else _at(record, cap['maxFrom'])
        if maximum is None:
            continue
        slots = [slot for path in cap['paths'] for slot in _slots(record, root, path)]
        yield slots, maximum, cap


def _valid(values, maximum, cap):
    if cap.get('skipUnknown') and any(value is None for value in values):
        return True
    if maximum == 0 and cap.get('zeroExact'):
        return all(value == 0 for value in values)
    known = [value for value in values if value is not None]
    return sum(known) <= maximum if cap.get('sum') else all(value <= maximum for value in known)


def valid_relative_caps(record, fields, caps):
    return all(_valid([value[key] for value, key, _ in slots], maximum, cap)
               for slots, maximum, cap in _limits(record, fields, caps))


def sample_relative_caps(record, fields, caps, rng):
    for slots, maximum, cap in _limits(record, fields, caps):
        if _valid([value[key] for value, key, _ in slots], maximum, cap):
            continue
        if maximum == 0 and cap.get('zeroExact'):
            for value, key, rule in slots:
                if rule['min'] == 0:
                    value[key] = 0
            continue
        known = [(value, key, rule) for value, key, rule in slots if value[key] is not None]
        remaining = maximum
        if cap.get('sum'):
            rng.shuffle(known)
            remaining -= sum(rule['min'] for _, _, rule in known)
        for value, key, rule in known:
            minimum = rule['min']
            upper = min(rule['max'], minimum + remaining if cap.get('sum') else maximum)
            if upper < minimum or (not cap.get('sum') and value[key] <= upper):
                continue
            value[key] = (rng.randint(minimum, math.floor(upper)) if rule['type'] == 'integer'
                          else rng.uniform(minimum, upper))
            if cap.get('sum'):
                remaining = max(0, remaining - (value[key] - minimum))
    return record
