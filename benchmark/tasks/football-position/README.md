# football-position

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `football-position` · **Anchor** `6b2487bcee3b-p009-979dcc5506:1`

Constructing Spaces and Times for Tactical Analysis in Football, p. 9, Fig. 4

**Drawing source**  [FootballPositionGlyph.vue](../../../dataset/glyphs/football-position/FootballPositionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "zoneOpacity": [
    0.0,
    0.0,
    0.0,
    0.0,
    0.19762702769590346,
    0.0,
    0.6874447973792258,
    0.3269111639359468,
    0.0
  ],
  "onPitchFraction": [
    0.0,
    0.7086330935251799
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py football-position --example public.png
python evaluation/evaluate.py football-position --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/football-position.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
