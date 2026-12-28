# rank-explorer-changes

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rank-explorer-changes/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rank-explorer-changes` · **Catalog anchor** `adfb7e6e9b1f-p005-33f273a8d4:1`

RankExplorer: Visualization of Ranking Changes in Large Time Series Data, p. 5, Fig. 6, panel a

**Drawing source**  [RankExplorerGlyph.vue](../_shared/rank-explorer/RankExplorerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"bins":[{"value":8.656219482421875,"share":0.03297761452188479},{"value":14.486351013183594,"share":0.03297761452188479},{"value":18.549667358398438,"share":0.03297761452188479},{"value":8.829360961914062,"share":0.03297761452188479},{"value":14.51776123046875,"share":0.03297761452188479},{"value":-4.981269836425781,"share":0.03297761452188479},{"value":-4.962532043457031,"share":0.03297761452188479},{"value":-5.093864440917969,"share":0.03297761452188479},{"value":-10.603294372558594,"share":0.03297761452188479},{"value":-11.236228942871094,"share":0.03297761452188479},{"value":-14.431358337402344,"share":0.03297761452188479},{"value":-5.00048828125,"share":0.03297761452188479},{"value":-5.00048828125,"share":0.03297761452188479},{"value":-5.070701599121094,"share":0.03297761452188479},{"value":-10.568748474121094,"share":0.03297761452188479},{"value":-11.630783081054688,"share":0.03297761452188479}],"unchangedShare":0.4531156689243318}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rank-explorer-changes --example public.png
node evaluation/evaluate.mjs rank-explorer-changes --reference target.png --index 0
~~~
