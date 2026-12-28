# subspace-index

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `subspace-index` · **Catalog anchor** `34c1f87626b4-p004-c454d70616:1`

Subspace search and visualization to make sense of alternative clusterings in high-dimensional data, p. 4, Fig. 4, panel 1

**Drawing source**  [SubspaceIndexGlyph.vue](../../glyphs/subspace-index/SubspaceIndexGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "dimensionCount": 12,
    "includedIndices": [
      2,
      3,
      7,
      10,
      11
    ]
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py subspace-index --example public.png
python evaluation/evaluate.py subspace-index --reference target.png --index 0
~~~
