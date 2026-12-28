# cowradar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cowradar` · **Anchor** `f6b49d189b0b-p021-25a13dab44:1`

Vessel Maps: A Survey of Map-Like Visualizations of the Cardiovascular System, p. 21, Fig. 16, panel b

**Drawing source**  [CowradarGlyph.vue](../../../dataset/glyphs/cowradar/CowradarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "segmentLength": 0.037839602077518984,
  "intensityMin": 0.301576868189313,
  "intensityMax": 0.4042985972374095
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cowradar --example public.png
python evaluation/evaluate.py cowradar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cowradar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
