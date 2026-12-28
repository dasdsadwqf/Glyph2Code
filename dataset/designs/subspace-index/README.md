# subspace-index

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/subspace-index/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `subspace-index` · **Catalog anchor** `34c1f87626b4-p004-c454d70616:1`

Subspace search and visualization to make sense of alternative clusterings in high-dimensional data, p. 4, Fig. 4, panel 1

**Drawing source**  [SubspaceIndexGlyph.vue](SubspaceIndexGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs subspace-index --example public.png
node evaluation/evaluate.mjs subspace-index --reference target.png --index 0
~~~
