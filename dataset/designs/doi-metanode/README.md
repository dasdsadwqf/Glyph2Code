# doi-metanode

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/doi-metanode/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `doi-metanode` · **Catalog anchor** `6ecfab5223bd-p009-65f6bdaf81:1`

A Modular Degree-of-Interest Specification for the Visual Analysis of Large Dynamic Networks, p. 9, Fig. 2

**Drawing source**  [DoiMetanodeGlyph.vue](DoiMetanodeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": {
    "mode": "schematic",
    "upperAngle": 26.760954544856745,
    "lowerRatio": 0.2
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs doi-metanode --example public.png
node evaluation/evaluate.mjs doi-metanode --reference target.png --index 0
~~~
