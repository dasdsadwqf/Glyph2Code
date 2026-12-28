# popi-list

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/popi-list/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `popi-list` · **Catalog anchor** `86bb935fcc81-p002-1e892c7123:1`

PoPI: Glyph Designs for Collaborative Filtering on Interactive Tabletops, p. 2, Fig. 2, panel A

**Drawing source**  [PopiGlyph.vue](../_shared/popi/PopiGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "matched": [
    true,
    false,
    false,
    true,
    true
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs popi-list --example public.png
node evaluation/evaluate.mjs popi-list --reference target.png --index 0
~~~
