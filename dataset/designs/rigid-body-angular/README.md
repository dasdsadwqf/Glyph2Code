# rigid-body-angular

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rigid-body-angular/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `rigid-body-angular` · **Catalog anchor** `b142ecb8e0c5-p004-9e80ae3c87:2`

Interactive 3D visualization of rigid body systems, p. 4, Fig. 7, panel b

**Drawing source**  [RigidBodyAngularGlyph.vue](RigidBodyAngularGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rigid-body-angular --example public.png
node evaluation/evaluate.mjs rigid-body-angular --reference target.png --index 0
~~~
