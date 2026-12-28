# eventcrumb-trial

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `eventcrumb-trial` · **Anchor** `1f871f4b3bc8-p007-430a2091fb:3`

HyPockeTuner: Bringing Hyperparameter Optimization to Mobile Devices, p. 7, Fig. 4

**Drawing source**  [EventcrumbTrialGlyph.vue](../../../dataset/glyphs/eventcrumb-trial/EventcrumbTrialGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "kind": "trial",
    "id": "测试执行",
    "label": "R1-2",
    "status": "running",
    "metric": null,
    "improver": null,
    "user": false,
    "progress": {
      "done": 2,
      "total": 9
    }
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eventcrumb-trial --example public.png
python evaluation/evaluate.py eventcrumb-trial --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/eventcrumb-trial.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
