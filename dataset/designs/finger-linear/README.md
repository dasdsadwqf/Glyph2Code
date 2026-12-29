# finger-linear

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/finger-linear/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `finger-linear` · **Catalog anchor** `50d1d9d2c766-p007-459e6868f5:2`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 7, Fig. 5, panel h

**Drawing source**  [FingerLinearGlyph.vue](FingerLinearGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs finger-linear --example public.png
node evaluation/evaluate.mjs finger-linear --reference target.png --index 0
~~~
