# historical-fire-wind

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `historical-fire-wind` · **Catalog anchor** `c182e476bb7e-p004-a1a9cd93d6:1`

An Interactive System for Exploring Historical Fire Data, p. 4, Fig. 4

**Drawing source**  [HistoricalFireGlyph.vue](../_shared/historical-fire/HistoricalFireGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 175.0,
  "length": 28.5
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs historical-fire-wind --example public.png
node evaluation/evaluate.mjs historical-fire-wind --reference target.png --index 0
~~~
