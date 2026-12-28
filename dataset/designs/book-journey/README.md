# book-journey

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/book-journey/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `book-journey` · **Catalog anchor** `ad7072910898-p007-a4e4fb2ed4:1`

Visualizing Historical Book Trade Data: An Iterative Design Study with Close Collaboration with Domain Experts, p. 7, Fig. 5, panel 上半部

**Drawing source**  [BookJourneyGlyph.vue](BookJourneyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "stage": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs book-journey --example public.png
node evaluation/evaluate.mjs book-journey --reference target.png --index 0
~~~
