# hoopinsight-shot

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hoopinsight-shot/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hoopinsight-shot` · **Catalog anchor** `21d5e59ba400-p005-f96d65e90e:1`

HoopInSight: Analyzing and Comparing Basketball Shooting Performance Through Visualization, p. 5, Fig. 4, panel a

**Drawing source**  [HoopInsightShotGlyph.vue](HoopInsightShotGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "before": {
      "regionAttempts": 40,
      "allAttempts": 94,
      "madeTwo": 27,
      "madeThree": 3
    },
    "after": {
      "regionAttempts": 49,
      "allAttempts": 70,
      "madeTwo": 15,
      "madeThree": 26
    }
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hoopinsight-shot --example public.png
node evaluation/evaluate.mjs hoopinsight-shot --reference target.png --index 0
~~~
