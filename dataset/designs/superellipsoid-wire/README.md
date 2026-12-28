# superellipsoid-wire

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/superellipsoid-wire/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `superellipsoid-wire` · **Catalog anchor** `7e83955a46d9-p002-77c019040e:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 2, Fig. 2

**Drawing source**  [NematicGlyph.vue](../_shared/nematic/NematicGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "alpha": 0,
  "beta": 4,
  "azimuth": 45,
  "elevation": 30
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs superellipsoid-wire --example public.png
node evaluation/evaluate.mjs superellipsoid-wire --reference target.png --index 0
~~~
