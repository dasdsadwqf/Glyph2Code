# flow-study-hedgehog

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-study-hedgehog/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `flow-study-hedgehog` · **Catalog anchor** `20f20c770325-p004-401cf064ce:1`

A 2D Flow Visualization User Study Using Explicit Flow Synthesis and Implicit Task Design, p. 4, Fig. Table 1

**Drawing source**  [FlowStudyHedgehogGlyph.vue](FlowStudyHedgehogGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "bearing": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-study-hedgehog --example public.png
node evaluation/evaluate.mjs flow-study-hedgehog --reference target.png --index 0
~~~
