# value-delta

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `value-delta` · **Anchor** `33c4014b796f-p003-2aa5a2015b:1`

Measures of the Benefit of Direct Encoding of Data Deltas for Data Pair Relation Perception, p. 3, Fig. Table 1, panel bar/difference

**Drawing source**  [DirectDeltaReference.ts](../../../dataset/glyphs/value-delta/DirectDeltaReference.ts)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py value-delta --example public.png
python evaluation/evaluate.py value-delta --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/value-delta.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
