# diatom-city-wave

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `diatom-city-wave` · **Anchor** `d1a0672e7e14-p001-af3ce17e64:3`

Generative Design Inspiration for Glyphs with Diatoms, p. 1, Fig. 1

**Drawing source**  [DiatomCityWaveReference.js](../../../dataset/glyphs/diatom-city-wave/DiatomCityWaveReference.js)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "region": "northeast",
  "area": 1213,
  "population": 8537673,
  "bike": 65,
  "transit": 85,
  "walk": 89
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py diatom-city-wave --example public.png
python evaluation/evaluate.py diatom-city-wave --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/diatom-city-wave.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
