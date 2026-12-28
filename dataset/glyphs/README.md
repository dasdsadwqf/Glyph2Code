# Glyph instances

[Instance index](index.json) · [Design catalog](../designs/) · [Dataset guide](../)

Each key identifies an annotated glyph in one figure. A row records the design ID, paper, page, figure or panel when known, scene, bounding box, annotation version and image asset ID. The bounding box belongs to the source scene. The asset ID identifies a crop in the annotation catalog. It is not a hash of the encoded WebP file.

The local research copy stores reviewed crops at `dataset/glyphs/<designId>/<imageAssetId>.webp`. The `localImage` field gives this repository-relative path. Each image is a lossless WebP of the annotated region, reduced when necessary to fit within 384 × 384 pixels. Multiple annotations may share the same image. The original articles and the crops remain outside the public distribution.

For a local comparison, open `browse.html` in this directory after preparing the private image collection. Public readers can use [the design examples](../designs/) to inspect component renderings. Model inputs and scoring are independent of these local files.
