# obtracker-frame

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/obtracker-frame/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `obtracker-frame` · **Catalog anchor** `dbd37dd56788-p007-927e756a08:1`

OBTracker: Visual Analytics of Off-ball Movements in Basketball, p. 7, Fig. 7, panel B

**Drawing source**  [ObTrackerFrameGlyph.vue](ObTrackerFrameGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "top": {
    "passing": 0.35111111111111104,
    "shooting": 0.8061111111111106
  },
  "bottom": {
    "passing": 0.8847222222222222,
    "shooting": 0.5544444444444442
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs obtracker-frame --example public.png
node evaluation/evaluate.mjs obtracker-frame --reference target.png --index 0
~~~
