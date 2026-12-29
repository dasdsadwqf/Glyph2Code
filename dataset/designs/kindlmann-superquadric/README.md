# kindlmann-superquadric

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/kindlmann-superquadric/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `kindlmann-superquadric` · **Catalog anchor** `c0e595e30638-p004-b5566f6ccc:1`

Superquadric tensor glyphs, p. 4, Fig. 7, panel a

**Drawing source**  [KindlmannGlyph.vue](../_shared/kindlmann/KindlmannGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "linear": 0.41,
  "planar": 0.13,
  "gamma": 1.6
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs kindlmann-superquadric --example public.png
node evaluation/evaluate.mjs kindlmann-superquadric --reference target.png --index 0
~~~
