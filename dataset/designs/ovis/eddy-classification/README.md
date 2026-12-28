# ovis

[All tasks](../../../../benchmark/) · [Design index](../../) · [Source annotations (JSON)](../../../glyphs/ovis/sources.json) · [Field meanings](../metadata/description.json) · [Protocol](../../../../PROTOCOL.md)

Other tasks for this design · [ovis-sea-level-threshold](../sea-level-threshold/)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ovis` · **Catalog anchor** `281638b43de0-p006-0b9b02eeca:1`

Ovis: A Framework for Visual Analysisof Ocean Forecast Ensembles, p. 6, Fig. 5

**Drawing source**  [OvisGlyph.vue](../OvisGlyph.vue) · [ovis.ts](../ovis.ts) · [adaptRiskRecord.mjs](../adaptRiskRecord.mjs)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"left":{"density":[[-0.9912779638207264,5.142480649377352],[-0.9698197445090816,1.9793241054270834],[-0.9370250089899411,4.194451704525709],[-0.916256350980463,3.345981056274056],[-0.7301908970346082,2.515991096657045],[-0.5664709634583499,1.3310911960559757],[-0.5626633830704107,0.06412141342562862],[-0.49607608551783433,5.273954898971943],[-0.4406700438993625,2.6279052987284675],[-0.43823680323263137,0.23989467394721875],[-0.4092180050970802,0.25959404328961816]],"halfWidth":27.955036109284034},"right":{"density":[[-0.9265423044776491,5.470585508458891],[-0.9059050701532246,4.474427558686224],[-0.5196392551231179,1.7081968715967573],[-0.4107894651151851,2.7086550835402714],[-0.1241539504342708,3.160937645354365]],"halfWidth":68.29707327843536},"eddyClassifications":[false,false,false,false,true]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ovis --example public.png
node evaluation/evaluate.mjs ovis --reference target.png --index 0
~~~
