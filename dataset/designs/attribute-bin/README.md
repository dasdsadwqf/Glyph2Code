# attribute-bin

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/attribute-bin/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `attribute-bin` · **Catalog anchor** `270d37f5aacb-p005-2f86f4dfd8:2`

Visual-interactive Exploration of Interesting Multivariate Relations in Mixed Research Data Sets, p. 5, Fig. 2

**Drawing source**  [BinAttributeGlyph.vue](BinAttributeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.010891,
    0.08335,
    0.273636,
    0.660075,
    1,
    0.885427,
    0.593803,
    0.000236
  ],
  "selected": 2,
  "range": [
    -31.1,
    -24.6
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs attribute-bin --example public.png
node evaluation/evaluate.mjs attribute-bin --reference target.png --index 0
~~~
