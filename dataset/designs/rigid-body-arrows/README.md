# rigid-body-arrows

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rigid-body-arrows/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rigid-body-arrows` · **Catalog anchor** `b142ecb8e0c5-p004-e95a9953f2:1`

Interactive 3D visualization of rigid body systems, p. 4, Fig. 6, panel a

**Drawing source**  [RigidBodyArrowGlyph.vue](RigidBodyArrowGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "tail": [
    190.10400390625,
    339.0479736328125
  ],
  "tip": [
    190.10400390625,
    25.9840087890625
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rigid-body-arrows --example public.png
node evaluation/evaluate.mjs rigid-body-arrows --reference target.png --index 0
~~~
