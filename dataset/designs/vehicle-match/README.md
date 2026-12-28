# vehicle-match

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vehicle-match` · **Catalog anchor** `a5c1e823f96c-p008-4a9c8ffb5b:2`

VEHICLE: Validation and Exploration of the Hierarchical Integration of Conflict Event Data, p. 8, Fig. 7, panel b

**Drawing source**  [VehicleMatchGlyph.vue](../../glyphs/vehicle-match/VehicleMatchGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py vehicle-match --example public.png
python evaluation/evaluate.py vehicle-match --reference target.png --index 0
~~~
