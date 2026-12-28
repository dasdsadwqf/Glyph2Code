# crystal-ball-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/crystal-ball-flower/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `crystal-ball-flower` · **Catalog anchor** `4a32c239fda0-p006-5cc792194a:1`

CrystalBall: A Visual Analytic System for Future Event Discovery and Analysis from Social Media Data, p. 6, Fig. 6

**Drawing source**  [ScopedCrystalBall.vue](../_shared/crystal-ball-flower/ScopedCrystalBall.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "npmi": 0.60355,
  "tweetSimilarity": 0.71328,
  "userDiversity": 1.0,
  "hashtagRatio": 0.82302,
  "linkRatio": 0.87789,
  "tweetCount": 17
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs crystal-ball-flower --example public.png
node evaluation/evaluate.mjs crystal-ball-flower --reference target.png --index 0
~~~
