# parallel-topics

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/parallel-topics/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `parallel-topics` · **Catalog anchor** `d388bb4a0520-p005-f181a826e6:1`

ParallelTopics: A probabilistic approach to exploring document collections, p. 5, Fig. 6

**Drawing source**  [ParallelTopicsGlyph.vue](ParallelTopicsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "minorShare": 0.03379318997511189
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs parallel-topics --example public.png
node evaluation/evaluate.mjs parallel-topics --reference target.png --index 0
~~~
