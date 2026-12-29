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


ALIASES = protocol.read('scripts/assets.json')['inputs']['valueAliases']


def archive_labels(dest):
    """Check the six files with renamed values before writing or resuming a pack."""
    styles = set()
    for name, mapping in ALIASES.items():
        path = dest / (name + '.json')
        if path.is_file():
            data = path.read_bytes()
            styles.add(any(key.encode() in data for key in mapping))
    if len(styles) > 1:
        raise ValueError('Mixed category labels. Regenerate into a new output directory.')
    return True in styles


def materialize(name, *, dest, check, archive=False):
    d = protocol.domain(name)
    out = [public_value(d['nested'], x) for x in records(d)]
    if public_value(d['nested'], d['published_record']) in out:
        raise ValueError('Public draw: ' + name)
    body = (json.dumps(out, ensure_ascii=False, allow_nan=False, separators=(',', ':'))+'\n').encode()
    path = dest / (name+'.json')
    if archive:
        for old, new in ALIASES.get(name, {}).items():
            body = body.replace(json.dumps(new).encode(), json.dumps(old, ensure_ascii=False).encode())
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
    archive = archive_labels(dest)
    if archive and not check and any(not (dest / (name+'.json')).is_file() for name in protocol.tasks):
        raise ValueError('Incomplete release pack. Regenerate into a new output directory.')
    fn = partial(materialize, dest=dest, check=check, archive=archive)
    count = sum(ordered_map(fn, list(protocol.tasks), workers))
    print('Verified' if check else 'Wrote', count, 'ordered inputs.')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--check', action='store_true')
    cli.add_argument('--output', type=Path)
    cli.add_argument('--workers', type=int, default=WORKERS)
    args = cli.parse_args()
    main(args.check, args.output, args.workers)
