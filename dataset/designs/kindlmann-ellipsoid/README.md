# kindlmann-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/kindlmann-ellipsoid/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `kindlmann-ellipsoid` · **Catalog anchor** `c0e595e30638-p003-aba6723d37:1`

Superquadric tensor glyphs, p. 3, Fig. 4, panel row 1, column 1

**Drawing source**  [KindlmannGlyph.vue](../_shared/kindlmann/KindlmannGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "linear": 0.0,
  "planar": 0.0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs kindlmann-ellipsoid --example public.png
node evaluation/evaluate.mjs kindlmann-ellipsoid --reference target.png --index 0
~~~
