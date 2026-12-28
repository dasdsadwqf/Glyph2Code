# football-position

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/football-position/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `football-position` · **Catalog anchor** `6b2487bcee3b-p009-979dcc5506:1`

Constructing Spaces and Times for Tactical Analysis in Football, p. 9, Fig. 4

**Drawing source**  [FootballPositionGlyph.vue](FootballPositionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs football-position --example public.png
node evaluation/evaluate.mjs football-position --reference target.png --index 0
~~~
