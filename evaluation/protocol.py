"""Resolve benchmark selectors against the dataset. Standard library only."""
from functools import lru_cache
from pathlib import Path
import argparse
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads((ROOT / path).read_bytes())


tasks = read('benchmark/tasks.json')
index = read('dataset/designs/index.json')
generation = read('benchmark/generation.json')
sampling = read('benchmark/sampling.json')
scoring = read('benchmark/scoring.json')


@lru_cache(maxsize=1)
def draw_checks():
    return read('experiments/input-digests.json')


@lru_cache(maxsize=None)
def entry(task):
    spec = tasks[task]
    design = index[spec['designId']]
    doc = read(design['file'])
    if doc['designId'] != spec['designId']:
        raise ValueError('Inconsistent design: ' + task)
    key = spec.get('variant', 'default')
    return {**design['variants'][key], **doc['variants'][key]}


@lru_cache(maxsize=None)
def settings(task):
    return entry(task)['reference']


def reference(task):
    data = settings(task)
    # Match the status text emitted by the pinned reference bundle.
    audit = read('scripts/assets.json')['runtime']['auditStatus'].get(task)
    if audit:
        data = dict(data, payload=dict(data['payload'], auditStatus=audit))
    return dict(designId=tasks[task]['designId'],
                **{k:v for k,v in data.items() if k not in ('recordKeys','recordLiteral','extraPublic')})


def checked(path, expected):
    data = (ROOT / path).read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError('Changed file: ' + path)
    return data


def contract_bytes(task):
    packet = entry(task)['contract']
    data = (json.dumps(packet, ensure_ascii=False, indent=1) + '\n').encode()
    if hashlib.sha256(data).hexdigest() != settings(task)['contractSHA256']:
        raise ValueError('Changed contract: ' + task)
    return data


def contract(task):
    meta = settings(task)
    packet = json.loads(contract_bytes(task))
    schema = 'nested' if 'recordKeys' in meta else 'flat'
    if packet.get('design') != task or set(packet) != set(generation['contractKeys'][schema]):
        raise ValueError('Unexpected public fields: ' + task)
    return packet


def public_value(nested, record):
    if not nested:
        return record
    return dict(record=record['record'], context={
        ('parameters' if k=='options' else k): v for k,v in record.items() if k!='record'})


def domain(task):
    """Keep insertion order: both the sampler and historical renderer consume it."""
    meta = settings(task)
    example = contract(task)['example']
    nested = 'recordKeys' in meta
    published = example
    if nested:
        # Reverse the public record/context split, retaining original number literals.
        inner = {'record': meta.get('recordLiteral', example['record'])}
        inner.update({('options' if k=='parameters' else k):v for k,v in example['context'].items()})
        published = {k: inner[k] for k in meta['recordKeys']}
        if public_value(True, published) != example:
            raise ValueError('Inconsistent public example: ' + task)
    return dict(design=task, domain=entry(task)['domain'], nested=nested,
                published_record=published, extraPublic=meta.get('extraPublic', []))


def generation_files(task):
    """Allow only the two checked public files. Never export the surrounding folder."""
    contract(task)
    obj = entry(task)
    if not obj['example']:
        raise ValueError('Local artwork required. See PROTOCOL.md for private reconstruction.')
    if generation['input'] != ['contract.json', 'example.png']:
        raise ValueError('Invalid generation file list')
    return {'contract.json': contract_bytes(task),
            'example.png': checked(obj['example'], settings(task)['imageSHA256'])}


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description='Export only the public generation inputs into a new folder.')
    cli.add_argument('task')
    cli.add_argument('output', type=Path)
    args = cli.parse_args()
    if args.task not in tasks:
        cli.error('Unknown task ID')
    files = generation_files(args.task)
    args.output.mkdir(parents=True, exist_ok=False)
    for name, data in files.items():
        (args.output / name).write_bytes(data)
