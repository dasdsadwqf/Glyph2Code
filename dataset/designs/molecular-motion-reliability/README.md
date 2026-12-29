# molecular-motion-reliability

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/molecular-motion-reliability/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `molecular-motion-reliability` · **Catalog anchor** `bacac611b438-p009-b8f2e8e006:2`

Automated Illustration of Molecular Flexibility, p. 9, Fig. 6, panel right

**Drawing source**  [ScoredMolecularMotionReliabilityGlyph.vue](ScoredMolecularMotionReliabilityGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs molecular-motion-reliability --example public.png
node evaluation/evaluate.mjs molecular-motion-reliability --reference target.png --index 0
~~~
