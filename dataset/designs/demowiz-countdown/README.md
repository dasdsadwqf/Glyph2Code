# demowiz-countdown

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `demowiz-countdown` · **Catalog anchor** `b89a7a6f2941-p005-3f0e7e733f:5`

DemoWiz: re-performing software demonstrations for a live presentation, p. 5, Fig. 5

**Drawing source**  [DemoWizTimingGlyph.vue](../_shared/demo-wiz-timing/DemoWizTimingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "remainingSeconds": 0.8530858543071584
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs demowiz-countdown --example public.png
node evaluation/evaluate.mjs demowiz-countdown --reference target.png --index 0
~~~
