# on-tube-sign

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `on-tube-sign` · **Catalog anchor** `16018ef1fa26-p004-9568c86e11:1`

On-Tube Attribute Visualization for Multivariate Trajectory Data, p. 4, Fig. 3

**Drawing source**  [OnTubeGlyph.vue](../_shared/on-tube/OnTubeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": -1.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs on-tube-sign --example public.png
node evaluation/evaluate.mjs on-tube-sign --reference target.png --index 0
~~~
