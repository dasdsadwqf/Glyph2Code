# dfseer-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dfseer-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dfseer-star` · **Catalog anchor** `706b0c694b58-p005-0d14adcf89:4`

DFSeer: A Visual Analytics Approach to Facilitate Model Selection for Demand Forecasting, p. 5, Fig. 3, panel d

**Drawing source**  [native-star-reference.js](native-star-reference.js) · [DFSeerGlyph.vue](../_shared/df-seer/DFSeerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"models":[{"id":"model-1","type":"unidentified","accuracy":0.6496822649228776},{"id":"model-2","type":"unidentified","accuracy":0.9321017817736439},{"id":"model-3","type":"unidentified","accuracy":0.6528023459005592},{"id":"model-4","type":"unidentified","accuracy":0.9596188517107412},{"id":"model-5","type":"unidentified","accuracy":0.6238882611725124},{"id":"model-6","type":"unidentified","accuracy":0.5971314263875827},{"id":"model-7","type":"unidentified","accuracy":0.36198021528086693},{"id":"model-8","type":"unidentified","accuracy":0.39023945178580666},{"id":"model-9","type":"unidentified","accuracy":0.6530676189452868},{"id":"model-10","type":"unidentified","accuracy":0.25732470250969885},{"id":"model-11","type":"unidentified","accuracy":0.5290258904595702},{"id":"model-12","type":"unidentified","accuracy":0.6154829523627758},{"id":"model-13","type":"unidentified","accuracy":0.5447782199110287},{"id":"model-14","type":"unidentified","accuracy":0.3390948434142101},{"id":"model-15","type":"unidentified","accuracy":0.24367098053341593},{"id":"model-16","type":"unidentified","accuracy":0.5354041640794659},{"id":"model-17","type":"unidentified","accuracy":0.457046759426917},{"id":"model-18","type":"unidentified","accuracy":0.457673065750477},{"id":"model-19","type":"unidentified","accuracy":0.26702717390518693},{"id":"model-20","type":"unidentified","accuracy":0.3601052572450661},{"id":"model-21","type":"unidentified","accuracy":0.29033695838453366},{"id":"model-22","type":"unidentified","accuracy":0.332848013945767},{"id":"model-23","type":"unidentified","accuracy":0.45778914950484384},{"id":"model-24","type":"unidentified","accuracy":0.4571956939570431},{"id":"model-25","type":"unidentified","accuracy":0.30799294773005226}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dfseer-star --example public.png
node evaluation/evaluate.mjs dfseer-star --reference target.png --index 0
~~~
