# vismop-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vismop-node` · **Catalog anchor** `86da901dba23-p008-ff36643a4c:1`

visMOP - A Visual Analytics Approach for Multi-omics Pathways, p. 8, Fig. 8

**Drawing source**  [VisMopNodeGlyph.vue](../../glyphs/vis-mop-node/VisMopNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "node": {
    "kind": "metabolite",
    "values": [
      null
    ]
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py vismop-node --example public.png
python evaluation/evaluate.py vismop-node --reference target.png --index 0
~~~
