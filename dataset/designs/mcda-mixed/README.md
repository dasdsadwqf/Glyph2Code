# mcda-mixed

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-mixed/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `mcda-mixed` · **Catalog anchor** `f808b556a873-p008-d57d28e73d:4`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel d

**Drawing source**  [McdaGlyph.vue](../_shared/mcda/McdaGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"values":[0.45075,0.82532,0.32484,0.19998,0.70046],"trend":[[0.00106,0.30688],[0.1052,0.56878],[0.13836,0.33069],[0.19991,0.59259],[0.22354,0.44973],[0.25194,0.66402],[0.2851,0.47355],[0.394,0.56878],[0.4224,0.40212],[0.52654,0.30688],[0.60705,0.16402],[0.70176,0.23545],[0.7112,0.37831],[0.73959,0.44973],[0.79638,0.40212],[0.95265,0.59259],[1.0,0.87831]],"filled":[0,0,1,1],"circle":[0.49705,0.99939]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-mixed --example public.png
node evaluation/evaluate.mjs mcda-mixed --reference target.png --index 0
~~~
