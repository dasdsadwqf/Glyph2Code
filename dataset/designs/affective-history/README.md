# affective-history

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/affective-history/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `affective-history` · **Catalog anchor** `775ea7330c3f-p003-dabac2031c:1`

Glyph-Based Visualization of Affective States, p. 3, Fig. 5

**Drawing source**  [AffectiveHistoryGlyph.vue](AffectiveHistoryGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": [
    4,
    1,
    1,
    5,
    9,
    7
  ],
  "arousal": [
    7,
    1,
    1,
    1,
    7,
    7
  ],
  "dominance": [
    3,
    5,
    5,
    5,
    5,
    5
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs affective-history --example public.png
node evaluation/evaluate.mjs affective-history --reference target.png --index 0
~~~
