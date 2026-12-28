# tangram-ratio

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tangram-ratio` · **Catalog anchor** `f743a0db62a8-p004-353c2b331c:1`

Visualizing Proximity-Based Spatiotemporal Behavior of Museum Visitors using Tangram Diagrams, p. 4, Fig. 2, panel a

**Drawing source**  [TangramGlyph.vue](../_shared/tangram/TangramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ratio": 0.6,
  "mapping": "area"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tangram-ratio --example public.png
node evaluation/evaluate.mjs tangram-ratio --reference target.png --index 0
~~~
