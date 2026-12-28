# missig

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `missig` · **Catalog anchor** `47c9e6fc3072-p004-ba35abb586:1`

To Explore What Isn't There—Glyph-Based Visualization for Analysis of Missing Values, p. 4, Fig. 1, panel a

**Drawing source**  [MissiGlyph.vue](../../glyphs/missi/MissiGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py missig --example public.png
python evaluation/evaluate.py missig --reference target.png --index 0
~~~
