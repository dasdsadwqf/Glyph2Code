# ftms-comet

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ftms-comet/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ftms-comet` · **Catalog anchor** `a2c47214f543-p003-9d5c32256e:1`

Analyzing Complex FTMS Simulations: a Case Study in High-Level Visualization of Ion Motions, p. 3, Fig. 4

**Drawing source**  [FtmsCometGlyph.vue](FtmsCometGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"record":{"mode":"observed","sections":[{"center":[46.264038,221.350037],"radius":67.986023,"aspect":0.6028299,"angle":0},{"center":[263.627991,124.731995],"radius":118.83197,"aspect":0.409351,"angle":0,"visibleSide":"positive","hiddenArc":[[[266.94397,5.927979],[231.719971,9.552002],[221.932007,100.343994],[220.599976,126.491943]],[[220.599976,126.491943],[219.16394,151.343994],[222.235962,179.488037],[231.323975,202.812012]],[[231.323975,202.812012],[236.612061,215.251953],[248.624023,243.975952],[265.31604,243.604004]]]},{"center":[541.992004,122.914001],"radius":118.834045,"aspect":0.3271456,"angle":0,"visibleSide":"negative","hiddenArc":[[[539.380005,4.015991],[568.447998,7.771973],[575.631958,103.027954],[576.536011,124.57605]],[[576.536011,124.57605],[577.515991,149.656006],[575.391968,176.823975],[567.916016,200.895996]],[[567.916016,200.895996],[564.784058,210.803955],[560.947998,220.55603],[555.660034,229.527954]],[[555.660034,229.527954],[551.491943,236.307983],[549.271973,240.387939],[540.719971,241.687988]]]},{"center":[738.959961,244.619995],"radius":66.072021,"aspect":0.5492793,"angle":0}],"ions":[[428.712036,165.812012],[600.018005,162.078003],[479.176025,144.745972],[657.929993,246.764038],[609.667969,162.687988],[606.796021,94.697998],[578.929993,229.718018],[752.062012,288.036011],[361.937988,195.820007],[456.932007,186.531982],[411.160034,198.309998],[468.80603,67.981995],[428.780029,58.692017],[372.952026,67.981995],[330.817993,73.247986],[325.453979,39.15802],[212.937988,76.695984],[107.124023,200.608032],[199.721985,166.614014],[668.94397,200.895996],[405.702026,132.809998],[358.203979,145.737976],[444.866028,128.884033],[337.807983,176.667969],[162.855957,209.033997],[155.674011,130.033997],[414.223999,36.667969],[36.070007,167.187988]],"guideRails":[[[44.400024,155.219971],[263.212036,6.215942],[541.680054,4.395996],[739.040039,177.527954]],[[86.343994,223.208008],[311.66394,135.68396],[503.472046,132.812012],[700.927979,243.699951]],[[4.371948,219.472046],[223.18396,103.988037],[573.280029,98.432007],[775.427979,241.784058]],[[50.911987,289.280029],[265.508057,239.488037],[539.764038,241.784058],[734.44397,308.81604]]]},"context":{}}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ftms-comet --example public.png
node evaluation/evaluate.mjs ftms-comet --reference target.png --index 0
~~~
