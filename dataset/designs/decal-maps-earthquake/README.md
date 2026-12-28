# decal-maps-earthquake

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `decal-maps-earthquake` · **Catalog anchor** `e09951146be3-p008-b915199f17:1`

Decal-Maps: Real-Time Layering of Decals on Surfaces for Multivariate Visualization, p. 8, Fig. 11, panel 11(a)

**Drawing source**  [DecalMapsGlyph.vue](../_shared/decal-maps/DecalMapsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs decal-maps-earthquake --example public.png
node evaluation/evaluate.mjs decal-maps-earthquake --reference target.png --index 0
~~~
