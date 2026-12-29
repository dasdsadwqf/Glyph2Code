# football-position

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/football-position/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `football-position` · **Catalog anchor** `6b2487bcee3b-p009-979dcc5506:1`

Constructing Spaces and Times for Tactical Analysis in Football, p. 9, Fig. 4

**Drawing source**  [FootballPositionGlyph.vue](FootballPositionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs football-position --example public.png
node evaluation/evaluate.mjs football-position --reference target.png --index 0
~~~
