# supernode

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `supernode` · **Anchor** `e04346eef3b2-p004-c5a1c379b9:3`

Dataopsy: Scalable and Fluid Visual Exploration using Aggregate Query Sculpting, p. 4, Fig. 6, panel a

**Drawing source**  [DataopsyGlyph.vue](../../../dataset/glyphs/dataopsy/DataopsyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 200
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py supernode --example public.png
python evaluation/evaluate.py supernode --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/supernode.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
