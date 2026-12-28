# kindlmann-superquadric

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `kindlmann-superquadric` · **Catalog anchor** `c0e595e30638-p004-b5566f6ccc:1`

Superquadric tensor glyphs, p. 4, Fig. 7, panel a

**Drawing source**  [KindlmannGlyph.vue](../../glyphs/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.41,
  "planar": 0.13,
  "gamma": 1.6
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py kindlmann-superquadric --example public.png
python evaluation/evaluate.py kindlmann-superquadric --reference target.png --index 0
~~~
