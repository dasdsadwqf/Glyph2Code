# nameclarifier-venn

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nameclarifier-venn` · **Anchor** `6e8fb0583243-p006-83ab05d0f1:1`

NameClarifier: A Visual Analytics System for Author Name Disambiguation, p. 6, Fig. 4

**Drawing source**  [NameClarifierGlyph.vue](../../../dataset/glyphs/name-clarifier/NameClarifierGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "left": 1.0,
  "right": 0.266663
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py nameclarifier-venn --example public.png
python evaluation/evaluate.py nameclarifier-venn --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/nameclarifier-venn.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
