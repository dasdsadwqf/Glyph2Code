# concept-thread

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/concept-thread/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `concept-thread` · **Reference source** `e3a1bf3c1c28-p007-00c3bdd5ba:2` · **Catalog anchor** `e3a1bf3c1c28-p007-00c3bdd5ba:1`

<i>ConceptThread</i>: Visualizing Threaded Concepts in MOOC Videos, p. 7, Fig. 3, panel b

**Drawing source**  [ConceptThreadGlyph.vue](ConceptThreadGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"radiusFraction":1.0,"importanceShade":1.0,"durations":[0.1215510422901086,0.09922972924124118,0.09922972924124118,0.09922972924124118,0.09922972924124118,0.10369399185101466,0.10369399185101466,0.10369399185101466,0.10369399185101466,0.10369399185101466,0.09922972924124118,0.09922972924124118,0.09922972924124118,0.09492175353599201,0.08454224533423788,0.05795158270381238,0.03332510664611048,0.0,0.0003427008813252227,0.06107424590692,0.170484686031562,0.3484884353718332,0.5505016607838651,0.7206326054511167,0.8382299576472028,0.8866373895434602,0.83278985602993,0.7501208558120972,0.6583183803092485,0.5841636923442665,0.6322273822666042,0.7877163215044779,0.9454487859700619,0.9953966881744419,0.8794478680345659,0.7081860630923147,0.5332875453884489,0.37764619272253525,0.2508304532363296,0.1597701308391757,0.10072309362159165,0.060648057110543746,0.04119431531418591,0.02780152748486546,0.018873002265318496,0.011558209979272737,0.00994447704577153,0.00994447704577153,0.00994447704577153,0.018806096689223162,0.018873002265318496,0.023337264875091978,0.02780152748486546,0.03673005270441242,0.043256346038912145,0.04897020831033865,0.05476860462511652,0.06652829211732886,0.08001070037882653,0.10815825446078789]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs concept-thread --example public.png
node evaluation/evaluate.mjs concept-thread --reference target.png --index 0
~~~
