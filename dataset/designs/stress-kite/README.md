# stress-kite

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/stress-kite/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `stress-kite` · **Catalog anchor** `902db045b9d2-p002-5ab30ee39b:2`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1, panel c

**Drawing source**  [StressKiteGlyph.vue](StressKiteGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "inner": {
    "lengths": [
      174.08,
      37.8
    ],
    "angles": [
      30.44,
      131.45
    ]
  },
  "outer": {
    "lengths": [
      182.93,
      53.0
    ],
    "angles": [
      25.77,
      123.33
    ]
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs stress-kite --example public.png
node evaluation/evaluate.mjs stress-kite --reference target.png --index 0
~~~
