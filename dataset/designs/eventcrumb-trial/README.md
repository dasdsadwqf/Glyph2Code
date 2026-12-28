# eventcrumb-trial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/eventcrumb-trial/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `eventcrumb-trial` · **Catalog anchor** `1f871f4b3bc8-p007-430a2091fb:3`

HyPockeTuner: Bringing Hyperparameter Optimization to Mobile Devices, p. 7, Fig. 4

**Drawing source**  [EventcrumbTrialGlyph.vue](EventcrumbTrialGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs eventcrumb-trial --example public.png
node evaluation/evaluate.mjs eventcrumb-trial --reference target.png --index 0
~~~
