# popi-list

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `popi-list` · **Anchor** `86bb935fcc81-p002-1e892c7123:1`

PoPI: Glyph Designs for Collaborative Filtering on Interactive Tabletops, p. 2, Fig. 2, panel A

**Drawing source**  [PopiGlyph.vue](../../../dataset/glyphs/popi/PopiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "matched": [
    true,
    false,
    false,
    true,
    true
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py popi-list --example public.png
python evaluation/evaluate.py popi-list --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/popi-list.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
