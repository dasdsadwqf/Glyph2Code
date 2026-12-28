"""Write or verify the ordered draws as public Vue props. Never feed these to a model."""
import argparse
from functools import partial
import json
from pathlib import Path
if __package__:
    from .regenerate import WORKERS, ordered_map, records, protocol
else:
    from regenerate import WORKERS, ordered_map, records, protocol
ROOT, public_value = protocol.ROOT, protocol.public_value


def materialize(name, *, dest, check):
    d = protocol.domain(name)
    out = [public_value(d['nested'], x) for x in records(d)]
    if public_value(d['nested'], d['published_record']) in out:
        raise ValueError('Public draw: ' + name)
    body = (json.dumps(out, ensure_ascii=False, allow_nan=False, separators=(',', ':'))+'\n').encode()
    path = dest / (name+'.json')
    if check or path.exists():
        if path.read_bytes() != body:
            raise ValueError('File mismatch: ' + name)
    else:
        with path.open('xb') as stream:
            stream.write(body)
    return len(out)


def main(check, output=None, workers=WORKERS):
    dest = output or ROOT / 'benchmark/heldout'
    if not check:
        dest.mkdir(parents=True, exist_ok=True)
    fn = partial(materialize, dest=dest, check=check)
    count = sum(ordered_map(fn, list(protocol.tasks), workers))
    print('Verified' if check else 'Wrote', count, 'ordered inputs.')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--check', action='store_true')
    cli.add_argument('--output', type=Path)
    cli.add_argument('--workers', type=int, default=WORKERS)
    args = cli.parse_args()
    main(args.check, args.output, args.workers)
