# rigid-body-angular

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rigid-body-angular` · **Anchor** `b142ecb8e0c5-p004-9e80ae3c87:2`

Interactive 3D visualization of rigid body systems, p. 4, Fig. 7, panel b

**Drawing source**  [RigidBodyAngularGlyph.vue](../../../dataset/glyphs/rigid-body-angular/RigidBodyAngularGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "origin": [
      0,
      0,
      0
    ],
    "axis": [
      0,
      0,
      1
    ],
    "signedValue": 4.6,
    "quantity": "angular-velocity",
    "units": "rad/s"
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rigid-body-angular --example public.png
python evaluation/evaluate.py rigid-body-angular --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rigid-body-angular.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
