# kindlmann-box

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `kindlmann-box` · **Catalog anchor** `c0e595e30638-p002-ee7cc2bce7:1`

Superquadric tensor glyphs, p. 2, Fig. 2, panel 第 1 行第 1 列

**Drawing source**  [KindlmannGlyph.vue](../../glyphs/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.0,
  "planar": 0.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py kindlmann-box --example public.png
python evaluation/evaluate.py kindlmann-box --reference target.png --index 0
~~~
