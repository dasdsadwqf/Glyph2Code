# topic-uncertainty

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `topic-uncertainty` · **Catalog anchor** `98004c067764-p006-42969d1dd0:1`

TopicPanorama: A Full Picture of Relevant Topics, p. 6, Fig. 9, panel 不确定性原理图

**Drawing source**  [TopicUncertaintyGlyph.vue](../../glyphs/topic-uncertainty/TopicUncertaintyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "测试主题",
    "corpora": [
      "乙",
      "甲",
      "丙"
    ],
    "uncertaintyCost": 0.8293869208724731
  },
  "context": {
    "parameters": {
      "corpora": [
        {
          "id": "甲",
          "color": "#99ca3b"
        },
        {
          "id": "乙",
          "color": "#f8a362"
        },
        {
          "id": "丙",
          "color": "#6da5d4"
        }
      ],
      "costDomain": [
        0,
        1
      ],
      "angleRange": [
        0,
        155
      ],
      "startAngle": -70.33971238684133,
      "uncertaintyCenter": 259.4942885053894,
      "showUncertainty": false
    }
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py topic-uncertainty --example public.png
python evaluation/evaluate.py topic-uncertainty --reference target.png --index 0
~~~
