# provenance-attribute

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `provenance-attribute` · **Anchor** `ab38a82422b8-p004-b8fbe88c53:1`

Utilizing Provenance as an Attribute for Visual Data Analysis: A Design Probe With ProvenanceLens, p. 4, Fig. 2, panel A

**Drawing source**  [ProvenancePositionGlyph.vue](../../../dataset/glyphs/provenance-position/ProvenancePositionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valuePercent": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py provenance-attribute --example public.png
python evaluation/evaluate.py provenance-attribute --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/provenance-attribute.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
