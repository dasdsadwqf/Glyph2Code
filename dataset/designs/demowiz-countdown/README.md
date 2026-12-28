# demowiz-countdown

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/demowiz-countdown/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `demowiz-countdown` · **Catalog anchor** `b89a7a6f2941-p005-3f0e7e733f:5`

DemoWiz: re-performing software demonstrations for a live presentation, p. 5, Fig. 5

**Drawing source**  [DemoWizTimingGlyph.vue](../_shared/demo-wiz-timing/DemoWizTimingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "remainingSeconds": 0.8530858543071584
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs demowiz-countdown --example public.png
node evaluation/evaluate.mjs demowiz-countdown --reference target.png --index 0
~~~
