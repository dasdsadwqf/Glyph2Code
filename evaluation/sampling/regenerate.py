"""Deterministic constrained draws. The published benchmark supplies the policy."""
import argparse
from concurrent.futures import ProcessPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import sys

if __package__:
    from .sampler import sample
else:
    from sampler import sample

if __package__ == 'evaluation.sampling':
    from .. import protocol
else:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    import protocol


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
