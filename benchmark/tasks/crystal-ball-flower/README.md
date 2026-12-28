# crystal-ball-flower

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `crystal-ball-flower` · **Anchor** `4a32c239fda0-p006-5cc792194a:1`

CrystalBall: A Visual Analytic System for Future Event Discovery and Analysis from Social Media Data, p. 6, Fig. 6

**Drawing source**  [ScopedCrystalBall.vue](../../../dataset/glyphs/crystal-ball-flower/ScopedCrystalBall.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py crystal-ball-flower --example public.png
python evaluation/evaluate.py crystal-ball-flower --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/crystal-ball-flower.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
