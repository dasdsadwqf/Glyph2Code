# nematic-alignment

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/nematic-alignment/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `nematic-alignment` · **Catalog anchor** `7e83955a46d9-p004-78ec543226:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 4, Fig. 4

**Drawing source**  [NematicGlyph.vue](../_shared/nematic/NematicGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "alignment": 1,
  "biaxialFraction": 0,
  "azimuth": 44.16,
  "elevation": 32.36
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nematic-alignment --example public.png
node evaluation/evaluate.mjs nematic-alignment --reference target.png --index 0
~~~
