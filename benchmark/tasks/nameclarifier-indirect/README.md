# nameclarifier-indirect

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `nameclarifier-indirect` · **Anchor** `6e8fb0583243-p006-d570f58e1b:7`

NameClarifier: A Visual Analytics System for Author Name Disambiguation, p. 6, Fig. 6, panel 比较链接中的 IC 圆

**Drawing source**  [ScopedNameClarifier.vue](../../../dataset/glyphs/nameclarifier-indirect/ScopedNameClarifier.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeRadius": 1.0031929016113281
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py nameclarifier-indirect --example public.png
python evaluation/evaluate.py nameclarifier-indirect --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/nameclarifier-indirect.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
