# top0-critical-point

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/top0-critical-point/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `top0-critical-point` · **Catalog anchor** `1d0799915819-p003-96dce5ea78:1`

A tool for visualizing the topology of three-dimensional vector fields, p. 3, Fig. 3

**Drawing source**  [Top0RealAxesScoped.vue](Top0RealAxesScoped.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs top0-critical-point --example public.png
node evaluation/evaluate.mjs top0-critical-point --reference target.png --index 0
~~~
