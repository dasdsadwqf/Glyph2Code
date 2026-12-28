# havior-coxcomb

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `havior-coxcomb` · **Catalog anchor** `dedf5b86fff8-p008-404ea097b2:1`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 8, Fig. 5

**Drawing source**  [HaviorCasualtyGlyph.vue](../_shared/havior-casualty/HaviorCasualtyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    1,
    3,
    4
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs havior-coxcomb --example public.png
node evaluation/evaluate.mjs havior-coxcomb --reference target.png --index 0
~~~
