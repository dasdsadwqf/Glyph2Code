# contact-sphere

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `contact-sphere` · **Catalog anchor** `67e8352988e2-p004-50b8d11464:1`

Using Visual Cues of Contact to Improve Interactive Manipulation of Virtual Objects in Industrial Assembly/Maintenance Simulations, p. 4, Fig. 4, panel proximity

**Drawing source**  [ContactCueGlyph.vue](../_shared/contact-cue/ContactCueGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mode": "proximity",
  "level": 0,
  "force": 0,
  "normalAngle": 90,
  "normalTilt": 14.797779,
  "baseRadius": 30
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contact-sphere --example public.png
node evaluation/evaluate.mjs contact-sphere --reference target.png --index 0
~~~
