# touchcounters

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/touchcounters/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `touchcounters` · **Catalog anchor** `6e469c6cf319-p003-9eb2d490d5:1`

TouchCounters: Designing Interactive Electronic Labels for Physical Containers, p. 3, Fig. 7

**Drawing source**  [TouchCountersAppletGlyph.vue](TouchCountersAppletGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"levels":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs touchcounters --example public.png
node evaluation/evaluate.mjs touchcounters --reference target.png --index 0
~~~
