# supernode

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/supernode/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `supernode` · **Catalog anchor** `e04346eef3b2-p004-c5a1c379b9:3`

Dataopsy: Scalable and Fluid Visual Exploration using Aggregate Query Sculpting, p. 4, Fig. 6, panel a

**Drawing source**  [DataopsyGlyph.vue](../_shared/dataopsy/DataopsyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 200
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs supernode --example public.png
node evaluation/evaluate.mjs supernode --reference target.png --index 0
~~~
