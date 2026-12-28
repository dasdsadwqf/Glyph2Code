# Glyph instances

[Instance index](index.json) · [Design catalog](../designs/) · [Dataset guide](../)

Open a design's [sources.json](C/sources.json) and look up the full WebP filename in `images`. The value is an array, since a crop can have multiple annotations. Each annotation gives the paper, page, figure or table, panel when available, scene and bounding box. Its `instanceId` points to the full record in [index.json](index.json).

Each key identifies an annotated glyph in one figure. A row records the design ID, paper, page, figure or panel when known, scene, bounding box, annotation version and image asset ID. The bounding box belongs to the source scene. The asset ID identifies a crop in the annotation catalog. It is not a hash of the encoded WebP file.

The local research copy stores reviewed crops at `dataset/glyphs/<designId>/<imageAssetId>.webp`. The `localImage` field gives this repository-relative path. Each image is a lossless WebP of the annotated region, reduced when necessary to fit within 384 × 384 pixels. Multiple annotations may share the same image. The original articles and the crops remain outside the public distribution.

Run `node scripts/glyph-sources.mjs --check` from the repository root to verify the JSON files against the instance index. Omit `--check` to regenerate them. Add `--local` to check that every private crop exists. Model inputs and scoring are independent of these local files.
