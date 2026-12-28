# touchcounters

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `touchcounters` · **Anchor** `6e469c6cf319-p003-9eb2d490d5:1`

TouchCounters: Designing Interactive Electronic Labels for Physical Containers, p. 3, Fig. 7

**Drawing source**  [TouchCountersAppletGlyph.vue](../../../dataset/glyphs/touch-counters-applet/TouchCountersAppletGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"levels":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py touchcounters --example public.png
python evaluation/evaluate.py touchcounters --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/touchcounters.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
