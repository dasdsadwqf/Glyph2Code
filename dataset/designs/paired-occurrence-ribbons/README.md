# paired-occurrence-ribbons

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/paired-occurrence-ribbons/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `paired-occurrence-ribbons` · **Catalog anchor** `b5933bfb0f02-p006-d514c54b0c:1`

Visualizing Co-occurrence of Events in Populations of Viral Genome Sequences, p. 6, Fig. 3, panel 独立说明图

**Drawing source**  [PairedOccurrenceGlyph.vue](PairedOccurrenceGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs paired-occurrence-ribbons --example public.png
node evaluation/evaluate.mjs paired-occurrence-ribbons --reference target.png --index 0
~~~
