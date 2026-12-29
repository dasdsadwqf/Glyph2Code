# mcda-spokes

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-spokes/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `mcda-spokes` · **Catalog anchor** `f808b556a873-p008-d57d28e73d:2`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel b

**Drawing source**  [McdaGlyph.vue](../_shared/mcda/McdaGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    0.93122,
    0.60012,
    0.93355,
    0.2671,
    0.80017,
    0.46653,
    0.79952,
    0.1995,
    0.46623
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-spokes --example public.png
node evaluation/evaluate.mjs mcda-spokes --reference target.png --index 0
~~~
