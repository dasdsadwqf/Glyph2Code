# tangram-duration

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tangram-duration/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tangram-duration` · **Catalog anchor** `f743a0db62a8-p007-25b6f6cc38:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 7, Fig. 7, panel 编码示意

**Drawing source**  [TangramGlyph.vue](../_shared/tangram/TangramGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 1.0,
  "guideShare": 0.4088961327394873
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tangram-duration --example public.png
node evaluation/evaluate.mjs tangram-duration --reference target.png --index 0
~~~
