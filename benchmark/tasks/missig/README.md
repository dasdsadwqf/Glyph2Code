# missig

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `missig` · **Anchor** `47c9e6fc3072-p004-ba35abb586:1`

To Explore What Isn't There—Glyph-Based Visualization for Analysis of Missing Values, p. 4, Fig. 1, panel a

**Drawing source**  [MissiGlyph.vue](../../../dataset/glyphs/missi/MissiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "selected": false,
  "missing": 0.3,
  "joint": null,
  "recorded": null,
  "conditional": null
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py missig --example public.png
python evaluation/evaluate.py missig --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/missig.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
