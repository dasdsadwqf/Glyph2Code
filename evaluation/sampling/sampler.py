"""Constrained Monte Carlo sampling for any compatible design and policy.

No benchmark manifest, browser, archive or third-party package is required.
"""
import hashlib
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent / 'constraints'))
from corpus_contracts import sample_hidden_records, valid_domain_record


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
