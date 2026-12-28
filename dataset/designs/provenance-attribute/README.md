# provenance-attribute

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/provenance-attribute/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `provenance-attribute` · **Catalog anchor** `ab38a82422b8-p004-b8fbe88c53:1`

Utilizing Provenance as an Attribute for Visual Data Analysis: A Design Probe With ProvenanceLens, p. 4, Fig. 2, panel A

**Drawing source**  [ProvenancePositionGlyph.vue](ProvenancePositionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valuePercent": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs provenance-attribute --example public.png
node evaluation/evaluate.mjs provenance-attribute --reference target.png --index 0
~~~
