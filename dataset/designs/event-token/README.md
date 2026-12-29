# event-token

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/event-token/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `event-token` · **Reference source** `c1765afb8d2e-p007-3f20728bde:1` · **Catalog anchor** `c1765afb8d2e-p003-743e741e07:1`

Exploring Multivariate Event Sequences Using Rules, Aggregations, and Selections, p. 7, Fig. 10

**Drawing source**  [PublishedEventSequenceTile.vue](PublishedEventSequenceTile.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "kind": "invite"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs event-token --example public.png
node evaluation/evaluate.mjs event-token --reference target.png --index 0
~~~
