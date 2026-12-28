# pareto-radial

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `pareto-radial` · **Anchor** `680f0b3b9dba-p004-4c74cc48a4:1`

Self-organizing maps for multi-objective pareto frontiers, p. 4, Fig. 1, panel proposed

**Drawing source**  [ParetoRadialGlyph.vue](../../../dataset/glyphs/pareto-radial/ParetoRadialGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.929,
    1,
    0.064,
    0.6,
    0.814
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py pareto-radial --example public.png
python evaluation/evaluate.py pareto-radial --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/pareto-radial.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
