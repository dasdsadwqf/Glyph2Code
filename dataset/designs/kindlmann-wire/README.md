# kindlmann-wire

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `kindlmann-wire` · **Catalog anchor** `c0e595e30638-p004-c12c807e78:1`

Superquadric tensor glyphs, p. 4, Fig. 6, panel 第 1 行第 1 列

**Drawing source**  [KindlmannGlyph.vue](../../glyphs/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "alpha": 0.25,
  "beta": 4.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py kindlmann-wire --example public.png
python evaluation/evaluate.py kindlmann-wire --reference target.png --index 0
~~~
