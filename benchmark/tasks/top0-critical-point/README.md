# top0-critical-point

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `top0-critical-point` · **Anchor** `1d0799915819-p003-96dce5ea78:1`

A tool for visualizing the topology of three-dimensional vector fields, p. 3, Fig. 3

**Drawing source**  [Top0RealAxesScoped.vue](../../../dataset/glyphs/top0-critical-point/Top0RealAxesScoped.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "realSigns": [
    "repelling",
    "repelling",
    "repelling"
  ],
  "lengthScales": [
    1,
    1,
    1
  ],
  "angleOffsets": [
    0,
    0,
    0
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py top0-critical-point --example public.png
python evaluation/evaluate.py top0-critical-point --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/top0-critical-point.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
