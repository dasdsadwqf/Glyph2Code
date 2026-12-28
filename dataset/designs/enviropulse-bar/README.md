# enviropulse-bar

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `enviropulse-bar` · **Catalog anchor** `7c058a6de7fa-p006-1533648af0:1`

EnviroPulse: Providing Feedback about the Expected Affective Valence of the Environment, p. 6, Fig. 5

**Drawing source**  [EnviroPulseGlyph.vue](../_shared/enviro-pulse/EnviroPulseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": 0.457089552238806
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs enviropulse-bar --example public.png
node evaluation/evaluate.mjs enviropulse-bar --reference target.png --index 0
~~~
