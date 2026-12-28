# provenance-attribute

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `provenance-attribute` · **Catalog anchor** `ab38a82422b8-p004-b8fbe88c53:1`

Utilizing Provenance as an Attribute for Visual Data Analysis: A Design Probe With ProvenanceLens, p. 4, Fig. 2, panel A

**Drawing source**  [ProvenancePositionGlyph.vue](../../glyphs/provenance-position/ProvenancePositionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valuePercent": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py provenance-attribute --example public.png
python evaluation/evaluate.py provenance-attribute --reference target.png --index 0
~~~
