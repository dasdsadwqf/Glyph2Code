# scalar-uncertainty

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `scalar-uncertainty` · **Catalog anchor** `b294a3415f3c-p003-5a2337102e:1`

Uni- and Multi-modal Uncertainty Visualization in 2D Scalar Field Ensembles, p. 3, Fig. 2

**Drawing source**  [ScalarUncertaintyGlyph.vue](../../glyphs/scalar-uncertainty/ScalarUncertaintyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "meanHundredths": 75,
  "stdHundredths": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py scalar-uncertainty --example public.png
python evaluation/evaluate.py scalar-uncertainty --reference target.png --index 0
~~~
