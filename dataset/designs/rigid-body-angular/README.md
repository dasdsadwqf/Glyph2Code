# rigid-body-angular

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rigid-body-angular` · **Catalog anchor** `b142ecb8e0c5-p004-9e80ae3c87:2`

Interactive 3D visualization of rigid body systems, p. 4, Fig. 7, panel b

**Drawing source**  [RigidBodyAngularGlyph.vue](../../glyphs/rigid-body-angular/RigidBodyAngularGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rigid-body-angular --example public.png
python evaluation/evaluate.py rigid-body-angular --reference target.png --index 0
~~~
