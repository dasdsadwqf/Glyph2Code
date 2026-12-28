# ecoal-event

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ecoal-event` · **Anchor** `40927024dc30-p006-b5e9ac220e:1`

ECoalVis: Visual Analysis of Control Strategies in Coal-fired Power Plants, p. 6, Fig. 4, panel E

**Drawing source**  [ScoredEcoalEventGlyph.vue](../../../dataset/glyphs/ecoal-event/ScoredEcoalEventGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "mode": "display",
    "stage": "orange",
    "icon": "fan",
    "name": "Damper",
    "eventKind": "control",
    "trend": "rising"
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ecoal-event --example public.png
python evaluation/evaluate.py ecoal-event --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ecoal-event.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
