# flow-superquadric

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-superquadric/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `flow-superquadric` · **Catalog anchor** `8c6ec2f65847-p003-da4e00eed9:1`

Minimally immersive flow visualization, p. 3, Fig. 1

**Drawing source**  [FlowSuperquadricGlyph.vue](FlowSuperquadricGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "exponents": [
    0,
    0
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-superquadric --example public.png
node evaluation/evaluate.mjs flow-superquadric --reference target.png --index 0
~~~
