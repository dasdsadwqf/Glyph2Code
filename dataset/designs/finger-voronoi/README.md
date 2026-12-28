# finger-voronoi

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/finger-voronoi/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `finger-voronoi` · **Catalog anchor** `50d1d9d2c766-p010-adc49379a6:3`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 10, Fig. 9, panel f

**Drawing source**  [publication-outline-adapter.js](publication-outline-adapter.js) · [FingerVoronoiGlyph.vue](FingerVoronoiGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"hull":[[20.839777172975346,387.5296712678654],[33.322434949388615,269.7833375573742],[87.35440480198315,75.5147204166894],[117.0564451229731,31.38744182169262],[448.0358766678382,91.69767488170584],[413.38669825564176,224.48280527203144]],"sites":[{"id":"1","x":130.9118001441523,"y":253.18755476975184,"power":0.0,"shade":0.9176470588235294},{"id":"2","x":209.4193055505501,"y":108.46259256015372,"power":-7128.026291281715,"shade":0.9490196078431372},{"id":"3","x":110.71505323775914,"y":93.22585315848792,"power":-10253.895279777396,"shade":0.8745098039215686},{"id":"4","x":336.9380610229091,"y":166.45270076298283,"power":-5907.818021167226,"shade":0.8941176470588236}],"selected":[],"strokeWidth":6.75}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs finger-voronoi --example public.png
node evaluation/evaluate.mjs finger-voronoi --reference target.png --index 0
~~~
