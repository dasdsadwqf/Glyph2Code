# suggestive-neighbors

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `suggestive-neighbors` · **Catalog anchor** `8aa55e1e4202-p005-44fe262b0c:1`

Structure-Based Suggestive Exploration: A New Approach for Effective Exploration of Large Networks, p. 5, Fig. 5

**Drawing source**  [SuggestiveGlyph.vue](../_shared/suggestive/SuggestiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "unexplored": 0.0,
  "status": "previous"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs suggestive-neighbors --example public.png
node evaluation/evaluate.mjs suggestive-neighbors --reference target.png --index 0
~~~
