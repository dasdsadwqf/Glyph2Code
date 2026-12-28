# event-token

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/event-token/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `event-token` · **Reference source** `c1765afb8d2e-p007-3f20728bde:1` · **Catalog anchor** `c1765afb8d2e-p003-743e741e07:1`

Exploring Multivariate Event Sequences Using Rules, Aggregations, and Selections, p. 7, Fig. 10

**Drawing source**  [PublishedEventSequenceTile.vue](PublishedEventSequenceTile.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "kind": "invite"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs event-token --example public.png
node evaluation/evaluate.mjs event-token --reference target.png --index 0
~~~
