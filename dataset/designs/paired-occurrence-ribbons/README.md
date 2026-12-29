# paired-occurrence-ribbons

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/paired-occurrence-ribbons/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `paired-occurrence-ribbons` · **Catalog anchor** `b5933bfb0f02-p006-d514c54b0c:1`

Visualizing Co-occurrence of Events in Populations of Viral Genome Sequences, p. 6, Fig. 3, panel standalone illustration

**Drawing source**  [PairedOccurrenceGlyph.vue](PairedOccurrenceGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "paired": [
      [
        45,
        775
      ],
      [
        452,
        617
      ]
    ],
    "unpaired": [
      [
        627,
        900
      ],
      [
        433,
        1359
      ]
    ]
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs paired-occurrence-ribbons --example public.png
node evaluation/evaluate.mjs paired-occurrence-ribbons --reference target.png --index 0
~~~
