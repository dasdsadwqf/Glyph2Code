# matchpad-abstract

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matchpad-abstract` · **Anchor** `9168c810025e-p004-576c2e1536:37`

MatchPad: Interactive Glyph-Based Visualization for Real-Time Sports Performance Analysis, p. 4, Fig. Table 1, panel Abstract Icon

**Drawing source**  [MatchpadGlyph.vue](../../../dataset/glyphs/matchpad/MatchpadGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "event": "restart",
  "team": "home"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matchpad-abstract --example public.png
python evaluation/evaluate.py matchpad-abstract --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/matchpad-abstract.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
