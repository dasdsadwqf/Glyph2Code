"""Known and unknown MotionGlyphs network states share one input contract."""


def valid_edge(edge, count):
    start, end = edge['from'], edge['to']
    return 0 <= start < count and 0 <= end < count and start != end


def valid_motion_network(record):
    nodes, edges = record['nodes'], record['edges']
    if nodes is None or edges is None:
        return nodes is None and edges is None
    return all(valid_edge(edge, len(nodes)) for edge in edges)


def sample_motion_network(record, rng):
    nodes, edges = record['nodes'], record['edges']
    if nodes is None:
        record['edges'] = None
    elif edges is None or len(nodes) < 2:
        record['edges'] = []
    else:
        for edge in edges:
            if not valid_edge(edge, len(nodes)):
                edge['from'], edge['to'] = rng.sample(range(len(nodes)), 2)
