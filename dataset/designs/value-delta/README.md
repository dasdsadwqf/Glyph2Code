# value-delta

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `value-delta` · **Reference source** `33c4014b796f-p003-2aa5a2015b:17` · **Catalog anchor** `33c4014b796f-p003-2aa5a2015b:1`

Measures of the Benefit of Direct Encoding of Data Deltas for Data Pair Relation Perception, p. 3, Fig. Table 1, panel bar/difference

**Drawing source**  [DirectDeltaReference.ts](DirectDeltaReference.ts)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "stimulus": {
    "kind": "bar",
    "start": 20,
    "end": 60
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs value-delta --example public.png
node evaluation/evaluate.mjs value-delta --reference target.png --index 0
~~~
