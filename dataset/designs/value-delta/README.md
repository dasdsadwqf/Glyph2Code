# value-delta

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/value-delta/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `value-delta` · **Reference source** `33c4014b796f-p003-2aa5a2015b:17` · **Catalog anchor** `33c4014b796f-p003-2aa5a2015b:1`

Measures of the Benefit of Direct Encoding of Data Deltas for Data Pair Relation Perception, p. 3, Fig. Table 1, panel bar/difference

**Drawing source**  [DirectDeltaReference.ts](DirectDeltaReference.ts)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "stimulus": {
    "kind": "bar",
    "start": 20,
    "end": 60
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs value-delta --example public.png
node evaluation/evaluate.mjs value-delta --reference target.png --index 0
~~~
