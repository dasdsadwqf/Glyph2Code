# procedural-uncertainty

[Design index](../../) · Catalog only · No scored task

![Component rendering](example.png)

**Component**  [ProceduralUncertaintyGlyph.vue](../../../dataset/glyphs/procedural-uncertainty/ProceduralUncertaintyGlyph.vue)

**Example**  [input.json](input.json) stores the annotated case data before any gallery-specific transformations. It has no held-out test set.

~~~json
{
  "design": "procedural-uncertainty",
  "input_origin": "pdf_hue_and_dispersion_estimates",
  "proceduralUncertainty": {
    "value": 0.43348,
    "uncertainty": 0.2359,
    "seed": 1,
    "sourceEvidence": {
      "figure": 13,
      "row": 1,
      "column": 1,
      "hueDegrees": 121.375,
      "areaRadiusPx": 3.4768
    }
  },
  "instance": "ecd7e58a5890-p008-d5638f718d:1"
}
~~~

**Instance**  `ecd7e58a5890-p008-d5638f718d:1` · [Instance metadata](../../instances.json)

Procedural annotation of uncertain information, p. 8, Fig. 13, panel 第 1 行第 1 列
