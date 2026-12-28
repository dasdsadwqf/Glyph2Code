# protego-aggregate

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `protego-aggregate` · **Anchor** `cfd88a92cfce-p004-53afe8a1d0:2`

ProtEGOnist: Visual Analysis of Interactions in Small World Networks Using Ego-graphs, p. 4, Fig. 2, panel a

**Drawing source**  [ProtegoGlyph.vue](../../../dataset/glyphs/protego/ProtegoGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeSize": 0.95469913,
  "propertyColor": "#da8235"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py protego-aggregate --example public.png
python evaluation/evaluate.py protego-aggregate --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/protego-aggregate.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
