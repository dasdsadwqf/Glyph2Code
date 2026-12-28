# nftracer-stakeholder

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nftracer-stakeholder` · **Anchor** `ed99b02a2e7e-p012-e0e56751bb:3`

<i>NFTracer</i>: Tracing NFT Impact Dynamics in Transaction-Flow Substitutive Systems With Visual Analytics, p. 12, Fig. 10, panel B 右侧

**Drawing source**  [NFTracerStakeholderGlyph.vue](../../../dataset/glyphs/nf-tracer-stakeholder/NFTracerStakeholderGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "counts": {
      "holder": 282,
      "buyer": 470,
      "seller": 460
    },
    "correlations": {
      "holder": 0.97,
      "buyer": 0.63,
      "seller": 0.64
    }
  },
  "context": {
    "variant": "nested-pie",
    "parameters": {
      "countAtFullRadius": 1600,
      "sizeScaling": "area"
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py nftracer-stakeholder --example public.png
python evaluation/evaluate.py nftracer-stakeholder --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/nftracer-stakeholder.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
