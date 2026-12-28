"""Coupled stage-card inputs for the AirLens benchmark contract."""

from datetime import date


def day_count(record):
    return (date.fromisoformat(record['endDate']) - date.fromisoformat(record['startDate'])).days + 1


def tree_within_weight(nodes, weight):
    return sum(node['weight'] for node in nodes) <= weight + 1e-8 and all(
        tree_within_weight(node.get('children', ()), node['weight']) for node in nodes
    )


def valid_stage(record):
    days = day_count(record)
    if days < 1 or record['rangeFraction'][0] > record['rangeFraction'][1]:
        return False
    cities = len(record['grid'])
    for group in record['groups']:
        members = set(group['members'])
        if (len(members) != len(group['members']) or max(members) >= cities
                or group['stackWidth'] * 2 >= group['plotBox'][2]):
            return False
        mode = group['mode']
        if mode == 'auto':
            mode = 'sequence' if days <= 30 and len(members) < 5 else 'icicle'
        sequences = group['sequences']
        prefix = group.get('treeSource') == 'prefix'
        if ((mode == 'sequence' or prefix) and (len(sequences) != len(members)
                or {item['city'] for item in sequences} != members)):
            return False
        if mode == 'sequence' and any(len(item['values']) != days for item in sequences):
            return False
        if prefix:
            if len(sequences) > group['totalWeight'] + 1e-8:
                return False
        elif ((mode == 'icicle' and not group['tree'])
              or not tree_within_weight(group['tree'], group['totalWeight'])):
            return False
    return True


def draw_tree(rng, weight, depth):
    count = rng.randint(1, min(3, weight))
    cuts = [0, *sorted(rng.sample(range(1, weight), count - 1)), weight]
    nodes = []
    for start, end in zip(cuts, cuts[1:]):
        value = end - start
        node = {'category': rng.randrange(7), 'weight': value}
        if depth and rng.random() < .7:
            node['children'] = draw_tree(rng, value, depth - 1)
        nodes.append(node)
    return nodes


def generate_stage(domain, rng, draw):
    fields = domain['fields']
    output = {name: draw(rule) for name, rule in fields.items() if name != 'groups'}
    output['rangeFraction'].sort()
    days = day_count(output)
    group_rules = fields['groups']['items']['fields']
    boxes = domain['construction']['groupBoxes']
    groups = []
    for style in boxes[:rng.randint(1, len(boxes))]:
        mode = draw(group_rules['mode'])
        count = rng.randint(1, 4 if mode == 'sequence' else 12)
        members = sorted(rng.sample(range(len(output['grid'])), count))
        sequence_view = mode == 'sequence' or (mode == 'auto' and days <= 30 and count < 5)
        prefix = sequence_view or rng.random() < .5
        sequences = [{'city': city, 'values': [rng.randrange(7) for _ in range(days)]} for city in members] if prefix else []
        group = {**style, 'mode': mode, 'treeSource': 'prefix' if prefix else 'provided',
                 'members': members, 'totalWeight': count, 'sequences': sequences,
                 'tree': [] if prefix else draw_tree(rng, count, 4)}
        group.update({name: draw(group_rules[name]) for name in ('start', 'end')})
        groups.append(group)
    output['groups'] = groups
    return output
