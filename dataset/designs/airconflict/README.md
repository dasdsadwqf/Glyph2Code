# airconflict

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/airconflict/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `airconflict` · **Catalog anchor** `4f0f493ed69e-p003-888330eac4:1`

Design of a Real Time Visual Analytics Support Tool for Conflict Detection and Resolution in Air Traffic Control, p. 3, Fig. 2, panel a

**Drawing source**  [AirConflictGlyph.vue](AirConflictGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "heading": -32.25144776956052,
  "length": 1.9507145079889694,
  "current": [
    -44.996232752939115,
    15.169856056546454
  ],
  "potential": [
    -31.977988926689836,
    20.21287120755799
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs airconflict --example public.png
node evaluation/evaluate.mjs airconflict --reference target.png --index 0
~~~
