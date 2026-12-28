# havior-thermo

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `havior-thermo` · **Anchor** `dedf5b86fff8-p006-72ee6da733:32`

Save It for the “Hot” Day: An LLM-Empowered Visual Analytics System for Heat Risk Management, p. 6, Fig. 2

**Drawing source**  [HaviorThermoGlyph.vue](../../../dataset/glyphs/havior-thermo/HaviorThermoGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py havior-thermo --example public.png
python evaluation/evaluate.py havior-thermo --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/havior-thermo.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
