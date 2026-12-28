# crystal-ball-ring

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `crystal-ball-ring` · **Catalog anchor** `4a32c239fda0-p001-07bf2884eb:1`

CrystalBall: A Visual Analytic System for Future Event Discovery and Analysis from Social Media Data, p. 1, Fig. 1, panel B

**Drawing source**  [ScopedCrystalBall.vue](../_shared/crystal-ball-flower/ScopedCrystalBall.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs crystal-ball-ring --example public.png
node evaluation/evaluate.mjs crystal-ball-ring --reference target.png --index 0
~~~
