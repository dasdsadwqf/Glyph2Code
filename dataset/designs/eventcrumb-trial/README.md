# eventcrumb-trial

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `eventcrumb-trial` · **Catalog anchor** `1f871f4b3bc8-p007-430a2091fb:3`

HyPockeTuner: Bringing Hyperparameter Optimization to Mobile Devices, p. 7, Fig. 4

**Drawing source**  [EventcrumbTrialGlyph.vue](../../glyphs/eventcrumb-trial/EventcrumbTrialGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eventcrumb-trial --example public.png
python evaluation/evaluate.py eventcrumb-trial --reference target.png --index 0
~~~
