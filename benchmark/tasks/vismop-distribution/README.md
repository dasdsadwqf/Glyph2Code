# vismop-distribution

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `vismop-distribution` · **Anchor** `86da901dba23-p006-4995d43489:1`

visMOP - A Visual Analytics Approach for Multi-omics Pathways, p. 6, Fig. 4

**Drawing source**  [VisMopGlyph.vue](../../../dataset/glyphs/vis-mop/VisMopGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"omics":[{"values":[-1.0,-1.0,-1.0,-0.919,-0.492,-0.429,-0.315,-0.296,-0.292,-0.237,-0.215,0.045,0.045,0.167,0.182,0.202,0.279,0.296,0.326,0.412,0.551,0.664,0.754,1.0,1.0,1.0],"unmeasured":6},{"values":[-1.0,-1.0,-0.776,-0.697,-0.42,-0.318,-0.082,-0.038,0.014,0.036,0.241,0.373,0.93],"unmeasured":19},{"values":[0.061,0.536],"unmeasured":52}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py vismop-distribution --example public.png
python evaluation/evaluate.py vismop-distribution --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/vismop-distribution.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
