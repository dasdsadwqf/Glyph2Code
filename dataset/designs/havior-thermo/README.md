# havior-thermo

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/havior-thermo/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `havior-thermo` · **Catalog anchor** `dedf5b86fff8-p006-72ee6da733:32`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 6, Fig. 2

**Drawing source**  [HaviorThermoGlyph.vue](HaviorThermoGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "knots": [
    {
      "temperature": 5,
      "percentile": 0.8
    },
    {
      "temperature": 10,
      "percentile": 2.2
    },
    {
      "temperature": 15,
      "percentile": 5.8
    },
    {
      "temperature": 20,
      "percentile": 29.0
    },
    {
      "temperature": 25,
      "percentile": 54.0
    },
    {
      "temperature": 30,
      "percentile": 98.0
    },
    {
      "temperature": 32.0,
      "percentile": 100.0
    }
  ],
  "observation": {
    "temperature": 30.0,
    "percentile": 98.0
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs havior-thermo --example public.png
node evaluation/evaluate.mjs havior-thermo --reference target.png --index 0
~~~
