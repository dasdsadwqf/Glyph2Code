# air-traffic

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `air-traffic` · **Catalog anchor** `49011411eafd-p004-840408b082:9`

Exploring Effects of Ecological Visual Analytics Interfaces on Experts' and Novices' Decision-Making Processes: A Case Study in Air Traffic Control, p. 4, Fig. 3

**Drawing source**  [SelectedMAirTraffic.vue](SelectedMAirTraffic.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "current": [
    64,
    16
  ],
  "potential": [
    149,
    14
  ],
  "rocdConflict": [
    -6.25,
    12.5
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs air-traffic --example public.png
node evaluation/evaluate.mjs air-traffic --reference target.png --index 0
~~~
