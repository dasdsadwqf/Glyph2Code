# airconflict

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/airconflict/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `airconflict` · **Catalog anchor** `4f0f493ed69e-p003-888330eac4:1`

Design of a Real Time Visual Analytics Support Tool for Conflict Detection and Resolution in Air Traffic Control, p. 3, Fig. 2, panel a

**Drawing source**  [AirConflictGlyph.vue](AirConflictGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs airconflict --example public.png
node evaluation/evaluate.mjs airconflict --reference target.png --index 0
~~~
