# contact-filter

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `contact-filter` · **Catalog anchor** `67e8352988e2-p005-a186d9d037:1`

Using Visual Cues of Contact to Improve Interactive Manipulation of Virtual Objects in Industrial Assembly/Maintenance Simulations, p. 5, Fig. 7

**Drawing source**  [ContactCueGlyph.vue](../_shared/contact-cue/ContactCueGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "angle": 180,
  "velocity": [
    1,
    0
  ],
  "filter": true,
  "idleSeconds": 0,
  "previousOpacity": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contact-filter --example public.png
node evaluation/evaluate.mjs contact-filter --reference target.png --index 0
~~~
