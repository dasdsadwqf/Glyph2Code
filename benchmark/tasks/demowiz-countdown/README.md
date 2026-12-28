# demowiz-countdown

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `demowiz-countdown` · **Anchor** `b89a7a6f2941-p005-3f0e7e733f:5`

DemoWiz: re-performing software demonstrations for a live presentation, p. 5, Fig. 5

**Drawing source**  [DemoWizTimingGlyph.vue](../../../dataset/glyphs/demo-wiz-timing/DemoWizTimingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "remainingSeconds": 0.8530858543071584
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py demowiz-countdown --example public.png
python evaluation/evaluate.py demowiz-countdown --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/demowiz-countdown.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
