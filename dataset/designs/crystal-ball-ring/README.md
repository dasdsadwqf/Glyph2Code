# crystal-ball-ring

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/crystal-ball-ring/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `crystal-ball-ring` · **Catalog anchor** `4a32c239fda0-p001-07bf2884eb:1`

CrystalBall: A Visual Analytic System for Future Event Discovery and Analysis from Social Media Data, p. 1, Fig. 1, panel B

**Drawing source**  [ScopedCrystalBall.vue](../_shared/crystal-ball-flower/ScopedCrystalBall.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "originDegrees": -90.0,
  "label": 16,
  "segments": [
    {
      "rank": 1,
      "arcWeight": 1.0
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs crystal-ball-ring --example public.png
node evaluation/evaluate.mjs crystal-ball-ring --reference target.png --index 0
~~~
