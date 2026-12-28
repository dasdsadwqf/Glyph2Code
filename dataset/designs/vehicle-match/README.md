# vehicle-match

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/vehicle-match/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `vehicle-match` · **Catalog anchor** `a5c1e823f96c-p008-4a9c8ffb5b:2`

VEHICLE: Validation and Exploration of the Hierarchical Integration of Conflict Event Data, p. 8, Fig. 7, panel b

**Drawing source**  [VehicleMatchGlyph.vue](VehicleMatchGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "current": 73,
    "previous": null,
    "maximum": 76
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vehicle-match --example public.png
node evaluation/evaluate.mjs vehicle-match --reference target.png --index 0
~~~
