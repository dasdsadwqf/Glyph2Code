# thread-states-histogram

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/thread-states-histogram/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `thread-states-histogram` · **Catalog anchor** `f9666f92ad09-p004-2133f6ddd5:1`

ThreadStates: State-based Visual Analysis of Disease Progression, p. 4, Fig. 5, panel a

**Drawing source**  [source-guides.js](../_shared/thread-states-histogram/source-guides.js) · [ThreadStatesGlyph.vue](../_shared/thread-states-histogram/ThreadStatesGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    5.84763,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs thread-states-histogram --example public.png
node evaluation/evaluate.mjs thread-states-histogram --reference target.png --index 0
~~~
