# top0-critical-point

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `top0-critical-point` · **Catalog anchor** `1d0799915819-p003-96dce5ea78:1`

A tool for visualizing the topology of three-dimensional vector fields, p. 3, Fig. 3

**Drawing source**  [Top0RealAxesScoped.vue](../../glyphs/top0-critical-point/Top0RealAxesScoped.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py top0-critical-point --example public.png
python evaluation/evaluate.py top0-critical-point --reference target.png --index 0
~~~
