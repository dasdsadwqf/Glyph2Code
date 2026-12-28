# touchcounters

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/touchcounters/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `touchcounters` · **Catalog anchor** `6e469c6cf319-p003-9eb2d490d5:1`

TouchCounters: Designing Interactive Electronic Labels for Physical Containers, p. 3, Fig. 7

**Drawing source**  [TouchCountersAppletGlyph.vue](TouchCountersAppletGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"levels":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs touchcounters --example public.png
node evaluation/evaluate.mjs touchcounters --reference target.png --index 0
~~~
