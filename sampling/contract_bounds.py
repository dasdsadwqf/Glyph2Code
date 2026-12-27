"""Constructive bounds for groups of numerical fields in contract records."""

import math


def _nonnegative_number(value):
    return type(value) in (int, float) and math.isfinite(value) and value >= 0


def _required_number(rule, allow_unknown=False):
    return (rule.get('type') in ('number', 'integer') and (allow_unknown or not rule.get('nullable'))
            and not rule.get('optional') and rule.get('min', -1) >= 0)


def _collection_item_rules(schema, length):
    return ([schema['items']] * length if schema['type'] == 'array' else schema['items'])


def check_collection_bounds(fields, bounds):
    if not isinstance(bounds, (list, tuple)):
        return False
    keys = set()
    for bound in bounds:
        if not isinstance(bound, dict):
            return False
        collection, field = bound.get('collection'), bound.get('field')
        allow_unknown = bound.get('skipUnknown', False)
        if (not isinstance(collection, str) or not isinstance(field, str)
                or not bound.keys() <= {'collection', 'field', 'max', 'maxFrom', 'tolerance', 'skipUnknown'}
                or type(allow_unknown) is not bool
                or ('max' in bound) == ('maxFrom' in bound)
                or not _nonnegative_number(bound.get('tolerance', 0))
                or (collection, field) in keys):
            return False
        schema = fields.get(collection, {})
        if schema.get('type') not in ('array', 'tuple'):
            return False
        items = _collection_item_rules(schema, 1)
        if not items or any(item.get('type') != 'object' or item.get('nullable')
                            or not _required_number(item['fields'].get(field, {}), allow_unknown) for item in items):
            return False
        if 'max' in bound:
            if not _nonnegative_number(bound['max']):
                return False
        elif (not isinstance(bound['maxFrom'], str)
              or not _required_number(fields.get(bound['maxFrom'], {}), allow_unknown)):
            return False
        keys.add((collection, field))
    return True


def _limit(record, bound):
    return bound['max'] if 'max' in bound else record[bound['maxFrom']]


def valid_collection_bounds(record, bounds):
    for bound in bounds:
        values = record.get(bound['collection']) or ()
        limit = _limit(record, bound)
        if limit is None:
            continue
        name = bound['field']
        if sum(item[name] for item in values if item[name] is not None) > limit + bound.get('tolerance', 0):
            return False
    return True


def sample_collection_bounds(record, fields, bounds, rng):
    for bound in bounds:
        collection, name = bound['collection'], bound['field']
        values = record.get(collection)
        if not values:
            continue
        limit = _limit(record, bound)
        slots = [index for index, item in enumerate(values) if item[name] is not None]
        if limit is None or sum(values[index][name] for index in slots) <= limit:
            continue
        schemas = [item['fields'][name] for item in _collection_item_rules(fields[collection], len(values))]
        available = limit - sum(schemas[index]['min'] for index in slots)
        if available < 0:
            continue
        rng.shuffle(slots)
        for index in slots:
            schema = schemas[index]
            minimum = schema['min']
            maximum = min(schema['max'], minimum + available)
            value = (rng.randint(minimum, math.floor(maximum)) if schema['type'] == 'integer'
                     else rng.uniform(minimum, maximum))
            values[index][name] = value
            available = max(0, available - (value - minimum))
    return record


def check_positive_collections(fields, guards):
    for guard in guards:
        if not isinstance(guard, dict) or set(guard) != {'collection', 'field', 'flags'}:
            return False
        collection, field, flags = guard['collection'], guard['field'], guard['flags']
        if not all(isinstance(name, str) for name in (collection, field)) or not isinstance(flags, list) or not flags:
            return False
        if not check_collection_bounds(fields, [{'collection': collection, 'field': field, 'max': 0}]):
            return False
        for name in flags:
            if not isinstance(name, str) or name not in fields:
                return False
            rule = fields[name]
            if rule['type'] != 'enum' or rule.get('optional') or any(type(v) not in (bool, type(None)) for v in rule['values']):
                return False
    return True


def valid_positive_collections(record, guards):
    return all(
        record[guard['collection']] is None
        or not any(record[flag] is True for flag in guard['flags'])
        or any(item[guard['field']] > 0 for item in record[guard['collection']])
        for guard in guards
    )
