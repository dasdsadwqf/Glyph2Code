# joint-skew

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `joint-skew` · **Catalog anchor** `32e928484015-p005-184cd1bf22:2`

Visualizing Summary Statistics and Uncertainty, p. 5, Fig. 7

**Drawing source**  [JointMomentGlyph.vue](../../glyphs/joint-moment/JointMomentGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "vector": [
    -102.0,
    -22.5
  ],
  "scale": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py joint-skew --example public.png
python evaluation/evaluate.py joint-skew --reference target.png --index 0
~~~
