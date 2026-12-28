# dataopsy-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataopsy-aggregate` · **Catalog anchor** `e04346eef3b2-p004-82991a6204:1`

Dataopsy: Scalable and Fluid Visual Exploration using Aggregate Query Sculpting, p. 4, Fig. 5

**Drawing source**  [DataopsyGlyph.vue](../_shared/dataopsy/DataopsyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 250,
  "weights": [
    111.67338647044053,
    117.42894494572107,
    130.8976685838384
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataopsy-aggregate --example public.png
node evaluation/evaluate.mjs dataopsy-aggregate --reference target.png --index 0
~~~
