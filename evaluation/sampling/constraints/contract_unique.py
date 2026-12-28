"""Validation and constructive draws for finite distinct array values."""


def valid_distinct_items(values):
    return len({(type(value), value) for value in values}) == len(values)


def valid_distinct_fields(values, keys):
    return all(valid_distinct_items([value[key] for value in values]) for key in keys)


def distinct_row_columns(rule):
    primary = rule['uniqueBy'] if rule.get('sampleWithoutReplacement') else ()
    return tuple(dict.fromkeys((*primary, *rule.get('uniqueFields', ()))))


def finite_enum(rule, count):
    return rule.get('type') == 'enum' and not rule.get('optional') and count <= len(rule['values'])


def valid_unique_sampling_rule(rule):
    if 'uniqueItems' in rule and rule['uniqueItems'] is not True:
        return False
    if 'sampleWithoutReplacement' in rule and (
        rule['sampleWithoutReplacement'] is not True or len(rule.get('uniqueBy', [])) != 1
        or rule.get('uniqueItems')
    ):
        return False
    if rule.get('uniqueItems') and ('uniqueBy' in rule or 'uniqueFields' in rule):
        return False
    if 'uniqueFields' in rule:
        keys = rule['uniqueFields']
        if (not isinstance(keys, list) or not keys or not all(isinstance(name, str) for name in keys)
                or len(keys) != len(set(keys))):
            return False
    item, count = rule['items'], rule['maxItems']
    if rule.get('uniqueItems'):
        return finite_enum(item, count)
    keys = distinct_row_columns(rule)
    return not keys or (item['type'] == 'object' and not item.get('nullable')
                        and all(finite_enum(item['fields'].get(key, {}), count) for key in keys))


def select_range(candidates, count, rng, position):
    if position is None:
        return rng.sample(candidates, count)
    start = round(position * (len(candidates) - count))
    return candidates[start:start + count]


def draw_distinct_array(rule, count, rng, position, draw):
    item = rule['items']
    if rule.get('uniqueItems'):
        selected = select_range(item['values'], count, rng, position)
        return [draw({**item, 'values': [value]}) for value in selected]
    keys = distinct_row_columns(rule)
    if not keys:
        return None
    fields = item['fields']
    columns = [select_range(fields[key]['values'], count, rng, position) for key in keys]
    rows = []
    for row in zip(*columns, strict=True):
        fixed_fields = {key: {**fields[key], 'values': [value]}
                        for key, value in zip(keys, row, strict=True)}
        rows.append(draw({**item, 'fields': {**fields, **fixed_fields}}))
    return rows


def check_key_subsets(fields, rules):
    for rule in rules:
        if (not isinstance(rule, dict) or set(rule) != {'source', 'target', 'key'}
                or not all(isinstance(value, str) for value in rule.values())):
            return False
        source, target, key = rule['source'], rule['target'], rule['key']
        if source == target or not all(name in fields and not fields[name].get('optional') for name in (source, target)):
            return False
        collection = fields[source]
        if collection['type'] != 'array' or collection['items']['type'] != 'object':
            return False
        key_field = collection['items']['fields'].get(key, {})
        if key_field.get('type') != 'enum' or key_field.get('optional') or collection['items'].get('nullable'):
            return False
        destination = fields[target]
        variants = destination['variants'] if destination['type'] == 'union' else [destination]
        if any(v['type'] != 'array' or v['items']['type'] != 'enum'
               or v['maxItems'] > 0 and not v.get('uniqueItems') for v in variants):
            return False
    return True


def valid_key_subsets(record, rules):
    return all(
        record[rule['source']] is None or record[rule['target']] is None
        or set(record[rule['target']]).issubset(item[rule['key']] for item in record[rule['source']])
        for rule in rules
    )


def assign_key_subsets(record, rules, rng):
    for rule in rules:
        source, target = record[rule['source']], record[rule['target']]
        if source is not None and target:
            keys = list(dict.fromkeys(item[rule['key']] for item in source))
            if len(target) <= len(keys):
                record[rule['target']] = rng.sample(keys, len(target))
