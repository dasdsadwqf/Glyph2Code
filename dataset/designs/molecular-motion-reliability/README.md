# molecular-motion-reliability

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/molecular-motion-reliability/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `molecular-motion-reliability` · **Catalog anchor** `bacac611b438-p009-b8f2e8e006:2`

Automated Illustration of Molecular Flexibility, p. 9, Fig. 6, panel right

**Drawing source**  [ScoredMolecularMotionReliabilityGlyph.vue](ScoredMolecularMotionReliabilityGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "mode": "display",
    "ribbon": [
      [
        149,
        109
      ],
      [
        177,
        281
      ],
      [
        153,
        432
      ]
    ],
    "direction": "forward",
    "span": 0.81,
    "fitBars": "compact",
    "stripes": "dense"
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs molecular-motion-reliability --example public.png
node evaluation/evaluate.mjs molecular-motion-reliability --reference target.png --index 0
~~~
