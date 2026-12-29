# flow-superquadric

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-superquadric/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `flow-superquadric` · **Catalog anchor** `8c6ec2f65847-p003-da4e00eed9:1`

Minimally immersive flow visualization, p. 3, Fig. 1

**Drawing source**  [FlowSuperquadricGlyph.vue](FlowSuperquadricGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "exponents": [
    0,
    0
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-superquadric --example public.png
node evaluation/evaluate.mjs flow-superquadric --reference target.png --index 0
~~~
