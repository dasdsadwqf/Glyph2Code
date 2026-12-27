"""Validate and construct the time and sampling grids in MAICo contracts."""

from domain_order import strict_values


def _valid_piano(record):
    return all(0 <= start < end <= record['steps'] for _, start, end in record['notes'])


def _construct_piano(record, _rng):
    steps = record['steps']
    for note in record['notes']:
        start, end = sorted(note[1:])
        note[1:] = [start * steps / 128, end * steps / 128] if start != end else [0, steps]


def _valid_pitch_strip(record):
    bands = record['bands']
    return (all(0 <= start < end <= 1 for _, start, end in bands)
            and all(left[2] <= right[1] for left, right in zip(bands, bands[1:])))


def _construct_pitch_strip(record, rng):
    bands = record['bands']
    bounds = strict_values([value for band in bands for value in band[1:]],
                           {'type': 'number', 'min': 0, 'max': 1}, rng, None)
    for index, band in enumerate(bands):
        band[1:] = bounds[2 * index:2 * index + 2]


def _valid_voice_lines(record):
    voices, bands = record['data']['voices'], record['data']['intervals']
    count = len(voices[0])
    return all(len(voice) == count for voice in voices) and all(len(band) == count - 1 for band in bands)


def _construct_voice_lines(record, rng):
    voices, bands = record['data']['voices'], record['data']['intervals']
    count = len(voices[0])
    for voice in voices[1:]:
        del voice[count:]
        voice.extend(rng.uniform(0, 80) for _ in range(count - len(voice)))
    segments = count - 1
    for band in bands:
        del band[segments:]
        band.extend(None if rng.randrange(5) == 0 else rng.uniform(-12, 12)
                    for _ in range(segments - len(band)))


REFERENCE_GUARDS = {
    'maico-piano': (_valid_piano, _construct_piano),
    'maico-pitch-strip': (_valid_pitch_strip, _construct_pitch_strip),
    'maico-voice-lines': (_valid_voice_lines, _construct_voice_lines),
}
