# nematic-alignment

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nematic-alignment` · **Catalog anchor** `7e83955a46d9-p004-78ec543226:1`

Superellipsoid-based, Real Symmetric Traceless Tensor Glyphs Motivated by Nematic Liquid Crystal Alignment Visualization, p. 4, Fig. 4

**Drawing source**  [NematicGlyph.vue](../_shared/nematic/NematicGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "alignment": 1,
  "biaxialFraction": 0,
  "azimuth": 44.16,
  "elevation": 32.36
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs nematic-alignment --example public.png
node evaluation/evaluate.mjs nematic-alignment --reference target.png --index 0
~~~
