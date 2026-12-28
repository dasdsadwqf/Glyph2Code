from collections import Counter, defaultdict

from copy import deepcopy

from itertools import product

import hashlib

import json

import math

from pathlib import Path

import random

from airlens_contract_domain import generate_stage, valid_stage

from contract_bounds import (
    check_collection_bounds, check_positive_collections, sample_collection_bounds,
    valid_collection_bounds, valid_positive_collections,
)

from contract_composition_guards import REFERENCE_GUARDS as COMPOSITION_GUARDS

from contract_conditional_guards import REFERENCE_GUARDS as CONDITIONAL_GUARDS

from contract_geometries import (
    check_orthonormal_pairs, check_tuple_geometry, construct_orthonormal_pairs,
    construct_tuple_geometry, valid_orthonormal_pairs, valid_tuple_geometry,
)

from contract_geometry_guards import valid_finger_voronoi, sample_finger_voronoi, valid_gav_coverage, sample_gav_coverage, valid_skylens_radar, sample_skylens_radar

from contract_intersections import check_intersection_bounds, sample_intersection_bounds, valid_intersection_bounds

from contract_layout_guards import REFERENCE_GUARDS as LAYOUT_GUARDS

from contract_relative import check_relative_caps, sample_relative_caps, valid_relative_caps

from contract_semantic_guards import REFERENCE_GUARDS as SEMANTIC_GUARDS

from contract_unique import (
    assign_key_subsets, check_key_subsets, draw_distinct_array, valid_distinct_fields, valid_distinct_items,
    valid_key_subsets, valid_unique_sampling_rule,
)

from domain_order import (
    assign_non_overlapping, assign_object_order, check_non_overlap, check_nondecreasing_array,
    check_nonincreasing_tuple, check_object_order, check_ordered_span, check_strict_array, check_strict_tuple,
    nondecreasing, nonincreasing,
    ordered_span_values, strict_values, strictly_increasing,
    valid_non_overlap, valid_object_order, valid_ordered_span,
)

MAX_SAMPLED_VALUES = 65_536

REFERENCE_GUARDS = {
    **COMPOSITION_GUARDS, **CONDITIONAL_GUARDS, **SEMANTIC_GUARDS, **LAYOUT_GUARDS,
    'finger-voronoi': (valid_finger_voronoi, sample_finger_voronoi),
    'gav-cell': (valid_gav_coverage, sample_gav_coverage),
    'skylens-comparison-radar': (valid_skylens_radar, sample_skylens_radar),
}

class SampleSizeLimit(ValueError):
    """The generator cannot materialize this record within its working budget."""

def valid_value(value, rule):
    kind = rule['type']
    if kind == 'enum':
        return any(type(value) is type(option) and value == option for option in rule['values'])
    if value is None and rule.get('nullable') is True:
        return True
    if kind == 'union':
        return any(valid_value(value, variant) for variant in rule['variants'])
    if kind == 'tuple':
        return (isinstance(value, list) and len(value) == len(rule['items'])
                and all(valid_value(item, entry) for item, entry in zip(value, rule['items'], strict=True))
                and (not rule.get('strictlyIncreasing') or strictly_increasing(value))
                and (not rule.get('nonIncreasing') or nonincreasing(value))
                and valid_ordered_span(value, rule)
                and valid_tuple_geometry(value, rule)
                and within_sum_bounds(value, rule.get('sumUpperBounds', ())))
    if kind == 'array':
        return (isinstance(value, list) and rule['minItems'] <= len(value) <= rule['maxItems']
                and all(valid_value(item, rule['items']) for item in value)
                and (not rule.get('strictlyIncreasing') or strictly_increasing(value))
                and (not rule.get('nonDecreasing') or nondecreasing(value))
                and valid_array_order(value, rule)
                and valid_non_overlap(value, rule)
                and (not rule.get('uniqueItems') or valid_distinct_items(value))
                and valid_distinct_fields(value, rule.get('uniqueFields', ()))
                and ('uniqueBy' not in rule or len(project_keys(value, rule['uniqueBy'])) == len(value)))
    if kind == 'object':
        return (valid_record(value, rule['fields'])
                and valid_object_order(value, rule)
                and valid_collection_bounds(value, rule.get('collectionSumBounds', ()))
                and valid_relative_caps(value, rule['fields'], rule.get('relativeCaps', ()))
                and valid_positive_collections(value, rule.get('positiveCollectionWhenTrue', ()))
                and all(value[left] != value[right] for left, right in rule.get('different', ())))
    return (type(value) in ({int} if kind == 'integer' else {int, float})
            and rule['min'] <= value <= rule['max'] and value not in rule.get('excludedValues', ()))

def valid_array_order(values, rule):
    pairs = zip(values, values[1:])
    increasing = rule.get('increasingKey')
    ordered = rule.get('orderedKeys', ())
    return all(
        (not rule.get('distinctConsecutive') or previous != current)
        and (increasing is None or (previous[increasing] < current[increasing]
                                    and current[increasing] - previous[increasing] >= rule.get('minimumIncrease', 0)))
        and all(previous[name] <= current[name] for name in ordered)
        for previous, current in pairs
    )

def valid_record(record, fields):
    if not isinstance(record, dict) or not record.keys() <= fields.keys():
        return False
    return all(valid_value(record[name], rule) if name in record else rule.get('optional') is True
               for name, rule in fields.items())

def relative_maximum(record, bound):
    value = record[bound['relativeTo']]
    exceptional_value, exceptional_divisor = bound.get('exception', (None, None))
    return abs(value) / (exceptional_divisor if value == exceptional_value else bound['divisor'])

def at_path(value, path):
    for part in path:
        value = value[part]
    return value

def project_keys(records, keys):
    return {json.dumps([record[key] for key in keys], sort_keys=True) for record in records}

def matching_keys(record, match):
    return (project_keys(at_path(record, match['source']), match['keys'])
            == project_keys(at_path(record, match['target']), match['keys']))

def within_sum_bounds(record, bounds):
    return all(sum(record[name] for name in bound['fields']) <= bound['max'] + 1e-12 for bound in bounds)

def valid_domain_record(record, domain):
    guard = domain.get('referenceGuard')
    if 'referenceGuard' in domain and (not isinstance(guard, str) or guard not in REFERENCE_GUARDS):
        return False
    if record is None:
        return domain.get('nullableRecord') is True
    if not valid_record(record, domain['fields']):
        return False
    graph = domain.get('simpleGraphEdgeLimit')
    if graph and record[graph['edges']] is not None:
        nodes = record[graph['nodes']]
        nodes = graph['fallbackNodes'] if nodes is None else nodes
        if record[graph['edges']] > nodes * (nodes - 1) // 2:
            return False
    return (all(
        record[bound['field']] <= relative_maximum(record, bound) + 1e-12
        for bound in domain.get('absUpperBounds', ())) and all(
        record[lo] is None or record[hi] is None or record[lo] <= record[hi]
        for lo, hi in domain.get('orderedPairs', ())) and all(
        len(record[first]) == len(record[second])
        for first, second in domain.get('equalLengths', ())) and all(
        record[rule['when']] != rule['equals'] or record[rule['field']] is None
        for rule in domain.get('nullWhen', ())) and within_sum_bounds(record, domain.get('sumUpperBounds', ())) and all(
        matching_keys(record, match) for match in domain.get('matchingKeys', ()))
        and valid_collection_bounds(record, domain.get('collectionSumBounds', ()))
        and valid_relative_caps(record, domain['fields'], domain.get('relativeCaps', ()))
        and ('intersectionBounds' not in domain or valid_intersection_bounds(record, domain['intersectionBounds']))
        and valid_key_subsets(record, domain.get('subsetOfKeys', ()))
        and valid_orthonormal_pairs(record, domain)
        and (guard is None or REFERENCE_GUARDS[guard][0](record))
        and (not domain.get('construction') or valid_stage(record)))

def matching_array(domain, path, keys):
    if not isinstance(path, list) or not path or not all(isinstance(part, str) for part in path):
        raise ValueError('Expected a path of required object fields to a matched array')
    rule = domain
    for part in path:
        rule = rule.get('fields', {}).get(part, {})
        if not rule or rule.get('optional') or rule.get('nullable'):
            raise ValueError('Expected a path of required object fields to a matched array')
    if rule.get('type') != 'array' or rule.get('uniqueBy') != keys:
        raise ValueError('Matched arrays must be unique by the declared keys')
    return rule

def checked_sampling_cases(domain):
    """Prepare optional ordered draws without changing the record validator."""
    fields = domain['fields']
    cases = domain.get('samplingCases', ())
    if not isinstance(cases, (list, tuple)) or ('samplingCases' in domain and not cases):
        raise ValueError('samplingCases must be a non-empty list of field overrides')
    prepared = []
    for index, case in enumerate(cases):
        try:
            usable = (isinstance(case, dict) and bool(case) and case.keys() <= fields.keys()
                      and all(check_rule(rule) for rule in case.values()))
        except (KeyError, TypeError, AttributeError):
            usable = False
        if not usable:
            raise ValueError(f'samplingCases[{index}] must provide valid rules for existing fields')
        prepared.append({**fields, **case})
    return prepared

def discrete_options(rule):
    if rule['type'] == 'enum':
        return rule['values']
    if rule['type'] == 'integer' and rule['max'] - rule['min'] < 32:
        return list(range(rule['min'], rule['max'] + 1)) + ([None] if rule.get('nullable') else [])

def sample_tuple(rule, rng, position, budget):
    items = rule['items']
    bounds = rule.get('sumUpperBounds', ())
    if not bounds:
        return [sample_value(item, rng, position, budget) for item in items]
    result = []
    for index, item in enumerate(items):
        limits = [
            bound['max'] - sum(result[k] if k < index else items[k]['min']
                               for k in bound['fields'] if k != index)
            for bound in bounds if index in bound['fields']
        ]
        if limits:
            maximum = min(item['max'], *limits)
            if item['type'] == 'integer':
                maximum = math.floor(maximum)
            item = {**item, 'max': max(item['min'], maximum)}
        result.append(sample_value(item, rng, position, budget))
    return result

def sample_value(rule, rng, position=None, budget=None):
    if budget is None:
        budget = [MAX_SAMPLED_VALUES]
    if budget[0] < 1:
        raise SampleSizeLimit('Generated record exceeds the materialization budget')
    budget[0] -= 1
    kind = rule['type']
    if position is None and rule.get('nullable') and rng.randrange(5) == 0:
        return None
    if kind == 'enum':
        choices = rule['values']
        return rng.choice(choices) if position is None else choices[round(position * (len(choices) - 1))]
    if kind == 'union':
        variants = rule['variants']
        variant = rng.choice(variants) if position is None else variants[round(position * (len(variants) - 1))]
        return sample_value(variant, rng, position, budget)
    if kind == 'object':
        fields = rule['fields']
        values = {name: sample_value(item, rng, position, budget) for name, item in fields.items()}
        assign_object_order(values, rule, lambda item: sample_value({**item, 'nullable': False}, rng, position, budget))
        sample_relative_caps(values, fields, rule.get('relativeCaps', ()), rng)
        return sample_collection_bounds(values, fields, rule.get('collectionSumBounds', ()), rng)
    if kind == 'tuple':
        values = sample_tuple(rule, rng, position, budget)
        if rule.get('strictlyIncreasing'):
            values = strict_values(values, rule['items'][0], rng, position)
        if rule.get('nonIncreasing'):
            values.sort(reverse=True)
        if 'orderedSpan' in rule:
            values = ordered_span_values(values, rule, rng, position)
        return construct_tuple_geometry(values, rule)
    if kind == 'array':
        lo, hi = rule['minItems'], rule['maxItems']
        count = rng.randint(lo, hi) if position is None else round(lo + position * (hi-lo))
        if count > budget[0]:
            raise SampleSizeLimit('Generated record exceeds the materialization budget')
        values = draw_distinct_array(rule, count, rng, position, lambda item: sample_value(item, rng, position, budget))
        if values is None:
            values = [sample_value(rule['items'], rng, position, budget) for _ in range(count)]
        if 'nonOverlapping' in rule:
            assign_non_overlapping(values, rule, rng, position)
        if rule.get('strictlyIncreasing'):
            return strict_values(values, rule['items'], rng, position)
        if rule.get('nonDecreasing'):
            return sorted(values)
        increasing = rule.get('increasingKey')
        if increasing is not None:
            values.sort(key=lambda item: item[increasing])
        for name in rule.get('orderedKeys', ()):
            ordered = sorted(item[name] for item in values)
            for item, value in zip(values, ordered, strict=True):
                item[name] = value
        return values
    lo, hi = rule['min'], rule['max']
    if position is None:
        return rng.randint(lo, hi) if kind == 'integer' else rng.uniform(lo, hi)
    if position in (0, 1):
        return (lo, hi)[int(position)]
    result = lo + position * (hi-lo)
    return round(result) if kind == 'integer' else result

def sample_hidden_records(domain, seed, count):
    """Generate distinct records from the legal domain, independent of authored probes."""
    if type(count) is not int or count < 1:
        raise ValueError('Hidden sample count must be positive')
    rng = random.Random(seed)
    guard = domain.get('referenceGuard')
    if 'referenceGuard' in domain and (not isinstance(guard, str) or guard not in REFERENCE_GUARDS):
        raise ValueError('Unknown reference guard')
    sampling_cases = checked_sampling_cases(domain)
    targets = [(match, matching_array(domain, match['target'], match['keys'])['items'])
               for match in domain.get('matchingKeys', ())]
    records = {}
    remaining = max(1_000_000, count * MAX_SAMPLED_VALUES * 2)
    size_rejections = 0
    for _ in range(max(1024, count * 256)):
        allowance = min(remaining, MAX_SAMPLED_VALUES)
        if allowance < 1:
            break
        budget = [allowance]
        case_fields = sampling_cases[len(records)] if len(records) < len(sampling_cases) else None
        draw_fields = case_fields if case_fields is not None else domain['fields']
        try:
            def draw(rule):
                return sample_value(rule, rng, budget=budget)

            record = (generate_stage({**domain, 'fields': draw_fields}, rng, draw) if domain.get('construction')
                      else {name: draw(rule) for name, rule in draw_fields.items()})
            for match, item_schema in targets:
                target = match['target']
                at_path(record, target[:-1])[target[-1]] = [
                    {**sample_value(item_schema, rng, budget=budget), **{key: source[key] for key in match['keys']}}
                    for source in at_path(record, match['source'])
                ]
        except SampleSizeLimit:
            size_rejections += 1
            continue
        finally:
            remaining -= allowance - budget[0]
        for bound in domain.get('absUpperBounds', ()):
            field = bound['field']
            record[field] = min(record[field], relative_maximum(record, bound))
        sample_collection_bounds(record, domain['fields'], domain.get('collectionSumBounds', ()), rng)
        sample_relative_caps(record, domain['fields'], domain.get('relativeCaps', ()), rng)
        if 'intersectionBounds' in domain:
            sample_intersection_bounds(record, domain['intersectionBounds'], rng)
        assign_key_subsets(record, domain.get('subsetOfKeys', ()), rng)
        construct_orthonormal_pairs(record, domain)
        if guard is not None:
            construct = REFERENCE_GUARDS[guard][1]
            if construct is not None:
                construct(record, rng)
        if (case_fields is None or valid_record(record, case_fields)) and valid_domain_record(record, domain):
            records.setdefault(json.dumps(record, sort_keys=True), record)
            if len(records) == count:
                return list(records.values())
    detail = f'; {size_rejections} draws exceeded the materialization budget' if size_rejections else ''
    raise ValueError(f'Sampled only {len(records)} distinct legal records; requested {count}{detail}')
