# smart-brush

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/smart-brush/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `smart-brush` · **Catalog anchor** `ed93003d749c-p001-bab13b6bae:2`

Smart Brushing for Parallel Coordinates, p. 1, Fig. 1

**Drawing source**  [native-calibrated-adapter.js](native-calibrated-adapter.js) · [smart-brush-native-publication.ts](smart-brush-native-publication.ts)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"bins":[{"width":0.2222222222222222,"leftSlope":-0.3750000000000069,"rightSlope":0.8749999999999992},{"width":0.25925925925925924,"leftSlope":-7.500115773132418e-15,"rightSlope":0.8249999999999797},{"width":0.2962962962962963,"leftSlope":-0.3000000000000326,"rightSlope":0.7249999999999699},{"width":0.2962962962962963,"leftSlope":-0.17500000000003868,"rightSlope":0.6499999999999707},{"width":0.2962962962962963,"leftSlope":-0.07500000000003927,"rightSlope":0.4999999999999665},{"width":0.4074074074074074,"leftSlope":-0.12500000000002592,"rightSlope":0.4571428571428518},{"width":0.48148148148148145,"leftSlope":-0.06428571428572444,"rightSlope":0.4196428571428671},{"width":0.4444444444444444,"leftSlope":-0.02142857142857551,"rightSlope":0.371428571428575},{"width":0.5555555555555556,"leftSlope":0.08035714285714625,"rightSlope":0.3035714285714363},{"width":0.5555555555555556,"leftSlope":8.6524995247009e-15,"rightSlope":0.31547619047620656},{"width":0.7037037037037037,"leftSlope":0.03750000000001255,"rightSlope":0.24999999999999128},{"width":0.7777777777777778,"leftSlope":0.051515151515153054,"rightSlope":0.21818181818182011},{"width":0.8518518518518519,"leftSlope":0.09545454545454513,"rightSlope":0.18618881118881458},{"width":1.0,"leftSlope":0.10164835164835553,"rightSlope":0.17912087912086583}],"belowExtent":1}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs smart-brush --example public.png
node evaluation/evaluate.mjs smart-brush --reference target.png --index 0
~~~
