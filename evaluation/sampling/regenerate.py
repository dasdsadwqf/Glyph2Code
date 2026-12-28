"""Deterministic constrained draws. The published benchmark supplies the policy."""
import argparse
from concurrent.futures import ProcessPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent), str(HERE/'constraints')]
from corpus_contracts import sample_hidden_records, valid_domain_record
import protocol


def validate(policy):
    if (policy['method'], policy['fieldLaw']) != ('constrained-monte-carlo','typed-uniform-v1'):
        raise ValueError('Unsupported sampling method or field law')
    if policy['scheduledCases'] is not False or policy['allowRepetition'] is not True:
        raise ValueError('Independent random draws require unscheduled cases with replacement')
    if not isinstance(policy['excludePublic'], bool) or type(policy['seed']) is not int:
        raise ValueError('Invalid exclusion policy or seed')
    for k in ('samples','maxAttempts'):
        if type(policy[k]) is not int or policy[k] <= 0:
            raise ValueError('Invalid ' + k)


def _draw(name, domain, public, index, policy):
    for attempt in range(policy['maxAttempts']):
        token = json.dumps([policy['stream'], policy['seed'], name, index, attempt],
                           separators=(',', ':')).encode()
        seed = int.from_bytes(hashlib.sha256(token).digest(), 'big')
        record = sample_hidden_records(domain, seed, 1)[0]
        if not valid_domain_record(record, domain):
            raise ValueError(name + ' invalid record')
        if record not in public:
            return record
    raise ValueError(name + ' exhausted the non-public draw budget')


def sample(design, policy, indices=None):
    """Sample in requested index order, independently of task or worker order."""
    validate(policy)
    domain = dict(design['domain'])
    domain.pop('samplingCases', None)
    public = [design['published_record'], *design.get('extraPublic', [])] if policy['excludePublic'] else []
    if indices is None:
        indices = range(policy['samples'])
    rows = []
    for i in indices:
        if type(i) is not int or not 0 <= i < policy['samples']:
            raise ValueError('Draw outside configured range')
        rows.append(_draw(design['design'], domain, public, i, policy))
    return rows


def draw(design, index, seed=None):
    policy = protocol.sampling if seed is None else dict(protocol.sampling, seed=seed)
    return sample(design, policy, [index])[0]


def records(design):
    """Reproduce published draws and verify the pre-adaptation digest."""
    values = sample(design, protocol.sampling)
    raw = json.dumps(values, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()
    name = design['design']
    if hashlib.sha256(raw).hexdigest() != protocol.draw_checks()[name]['sha256']:
        raise ValueError('Draw mismatch: ' + name)
    return values


def ordered_map(fn, names, workers):
    if workers < 1:
        raise ValueError('workers must be positive')
    if workers == 1:
        yield from map(fn, names)
    else:
        with ProcessPoolExecutor(max_workers=min(workers, len(names))) as pool:
            yield from pool.map(fn, names)


def check_task(name):
    rows = records(protocol.domain(name))
    distinct = len({json.dumps(x,sort_keys=True) for x in rows})
    if distinct != protocol.draw_checks()[name]['distinct']:
        raise ValueError('Distinct count mismatch: ' + name)
    return distinct


WORKERS = min(4, os.cpu_count() or 1)


def check(workers=WORKERS):
    tasks = protocol.tasks
    if set(tasks) != set(protocol.draw_checks()):
        raise ValueError('Unmatched task and digest keys')
    total = sum(ordered_map(check_task, list(tasks), workers))
    print(f"{len(tasks)} ordered draw digests match, {len(tasks)*protocol.sampling['samples']:,} draws, "
          f"{total:,} distinct within tasks.")


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--workers', type=int, default=WORKERS)
    check(cli.parse_args().workers)
