# dataopsy-aggregate

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataopsy-aggregate` · **Anchor** `e04346eef3b2-p004-82991a6204:1`

Dataopsy: Scalable and Fluid Visual Exploration using Aggregate Query Sculpting, p. 4, Fig. 5

**Drawing source**  [DataopsyGlyph.vue](../../../dataset/glyphs/dataopsy/DataopsyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 250,
  "weights": [
    111.67338647044053,
    117.42894494572107,
    130.8976685838384
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataopsy-aggregate --example public.png
python evaluation/evaluate.py dataopsy-aggregate --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataopsy-aggregate.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
