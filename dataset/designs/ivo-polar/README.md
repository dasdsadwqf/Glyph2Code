# ivo-polar

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ivo-polar/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ivo-polar` · **Catalog anchor** `573ce6eff8d4-p007-6eabbef641:1`

Towards Utilizing GPUs in Information Visualization: A Model and Implementation of Image-Space Operations, p. 7, Fig. 11

**Drawing source**  [IvoPolarGlyph.vue](IvoPolarGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    228,
    0,
    196,
    29
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ivo-polar --example public.png
node evaluation/evaluate.mjs ivo-polar --reference target.png --index 0
~~~
