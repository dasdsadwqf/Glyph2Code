# tangram-flow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tangram-flow/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tangram-flow` · **Reference source** `f743a0db62a8-p006-6d69272ad5:3` · **Catalog anchor** `f743a0db62a8-p006-6d69272ad5:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 6, Fig. 5, panel 5(b)

**Drawing source**  [TangramGlyph.vue](../_shared/tangram/TangramGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tangram-flow --example public.png
node evaluation/evaluate.mjs tangram-flow --reference target.png --index 0
~~~
