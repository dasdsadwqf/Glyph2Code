# kindlmann-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/kindlmann-ellipsoid/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `kindlmann-ellipsoid` · **Catalog anchor** `c0e595e30638-p003-aba6723d37:1`

Superquadric tensor glyphs, p. 3, Fig. 4, panel 第 1 行第 1 列

**Drawing source**  [KindlmannGlyph.vue](../_shared/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.0,
  "planar": 0.0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs kindlmann-ellipsoid --example public.png
node evaluation/evaluate.mjs kindlmann-ellipsoid --reference target.png --index 0
~~~
