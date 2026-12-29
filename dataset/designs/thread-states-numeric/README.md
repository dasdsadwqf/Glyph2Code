# thread-states-numeric

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/thread-states-numeric/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `thread-states-numeric` · **Catalog anchor** `f9666f92ad09-p004-2133f6ddd5:19`

ThreadStates: State-based Visual Analysis of Disease Progression, p. 4, Fig. 5, panel c, design iteration matrix, Feature 1 × A

**Drawing source**  [source-guides.js](../_shared/thread-states-histogram/source-guides.js) · [ThreadStatesGlyph.vue](../_shared/thread-states-histogram/ThreadStatesGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "amount": 76.70667,
  "values": [
    0.0,
    0.13612,
    0.37418,
    0.47609,
    0.5103,
    0.578,
    0.61221,
    0.64643,
    0.74834,
    0.78256,
    0.85026,
    0.88448,
    0.91795,
    0.95216,
    0.98638,
    1.15673,
    1.19021,
    1.29212,
    1.63282,
    3.40102,
    4.21706
  ],
  "weights": [
    0.03138706,
    0.03339826,
    0.10019558,
    0.03340783,
    0.03339866,
    0.03339826,
    0.03339866,
    0.13360341,
    0.06679692,
    0.06680649,
    0.06679692,
    0.06680649,
    0.03339866,
    0.03339826,
    0.03339866,
    0.03339826,
    0.03340823,
    0.03339866,
    0.03339826,
    0.03339826,
    0.03340823
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs thread-states-numeric --example public.png
node evaluation/evaluate.mjs thread-states-numeric --reference target.png --index 0
~~~
