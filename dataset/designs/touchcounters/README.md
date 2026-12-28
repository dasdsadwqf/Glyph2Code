# touchcounters

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `touchcounters` · **Catalog anchor** `6e469c6cf319-p003-9eb2d490d5:1`

TouchCounters: Designing Interactive Electronic Labels for Physical Containers, p. 3, Fig. 7

**Drawing source**  [TouchCountersAppletGlyph.vue](../../glyphs/touch-counters-applet/TouchCountersAppletGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"levels":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py touchcounters --example public.png
python evaluation/evaluate.py touchcounters --reference target.png --index 0
~~~
