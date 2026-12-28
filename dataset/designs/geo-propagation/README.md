# geo-propagation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/geo-propagation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `geo-propagation` · **Reference source** `7975b2e67d3e-p001-dc740f7294:13` · **Catalog anchor** `7975b2e67d3e-p001-dc740f7294:1`

A Comparison of Geographical Propagation Visualizations, p. 1, Fig. 1, panel c

**Drawing source**  [GeoPropagationGlyph.vue](GeoPropagationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0,
    2,
    8,
    21,
    30,
    44,
    49,
    52,
    51
  ],
  "selected": 6
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs geo-propagation --example public.png
node evaluation/evaluate.mjs geo-propagation --reference target.png --index 0
~~~
