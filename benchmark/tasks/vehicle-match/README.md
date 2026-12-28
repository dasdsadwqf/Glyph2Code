# vehicle-match

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vehicle-match` · **Anchor** `a5c1e823f96c-p008-4a9c8ffb5b:2`

VEHICLE: Validation and Exploration of the Hierarchical Integration of Conflict Event Data, p. 8, Fig. 7, panel b

**Drawing source**  [VehicleMatchGlyph.vue](../../../dataset/glyphs/vehicle-match/VehicleMatchGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py vehicle-match --example public.png
python evaluation/evaluate.py vehicle-match --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/vehicle-match.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
