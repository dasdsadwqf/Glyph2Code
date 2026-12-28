# flow-study-hedgehog

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-study-hedgehog/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `flow-study-hedgehog` · **Catalog anchor** `20f20c770325-p004-401cf064ce:1`

A 2D Flow Visualization User Study Using Explicit Flow Synthesis and Implicit Task Design, p. 4, Fig. Table 1

**Drawing source**  [FlowStudyHedgehogGlyph.vue](FlowStudyHedgehogGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-study-hedgehog --example public.png
node evaluation/evaluate.mjs flow-study-hedgehog --reference target.png --index 0
~~~
