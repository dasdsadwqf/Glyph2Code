# comment-analyzer

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `comment-analyzer` · **Anchor** `d35978fa5a6a-p002-5a29ca1043:1`

Comment Analyzer: A Tool for Analyzing Comment Sets and Thread Structures of News Articles, p. 2, Fig. 1, panel 系统截图的聚合与单评实例

**Drawing source**  [CommentGlyph.vue](../../../dataset/glyphs/comment/CommentGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mode": "indicator",
  "stances": [
    0.02749982982778572,
    0.0414539513988156,
    0.1083656660540467,
    0.543530052413042,
    0.17874889388060716,
    0.06929412565516302,
    0.031107480770539785
  ],
  "indicators": [
    0.215,
    0.247,
    0.607,
    0.488,
    0.088,
    0.221,
    0.137,
    0.031,
    0.059,
    0.041,
    0.168,
    0.168,
    0.366,
    0.092,
    0.066
  ],
  "aggregate": {
    "scale": "area",
    "sizeFraction": 1.0,
    "startAngle": -58
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py comment-analyzer --example public.png
python evaluation/evaluate.py comment-analyzer --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/comment-analyzer.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
