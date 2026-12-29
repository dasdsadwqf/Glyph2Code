# tangram-flow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tangram-flow/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tangram-flow` · **Reference source** `f743a0db62a8-p006-6d69272ad5:3` · **Catalog anchor** `f743a0db62a8-p006-6d69272ad5:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 6, Fig. 5, panel 5(b)

**Drawing source**  [TangramGlyph.vue](../_shared/tangram/TangramGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "angle": 0,
  "sides": [
    {
      "size": 0.92517,
      "share": 0.3981364821386203
    },
    {
      "size": 0,
      "share": 0
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tangram-flow --example public.png
node evaluation/evaluate.mjs tangram-flow --reference target.png --index 0
~~~
