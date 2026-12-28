# Glyph instances

[Instance index](index.json) · [Design catalog](../designs/) · [Dataset guide](../)

Open a design folder such as [C](C/) to see its source papers, page numbers, figure or table numbers, and panels. Match the first 12 characters of the WebP filename to the crop prefix. Multiple source annotations for the same crop are listed separately.

Each key identifies an annotated glyph in one figure. A row records the design ID, paper, page, figure or panel when known, scene, bounding box, annotation version and image asset ID. The bounding box belongs to the source scene. The asset ID identifies a crop in the annotation catalog. It is not a hash of the encoded WebP file.

The local research copy stores reviewed crops at `dataset/glyphs/<designId>/<imageAssetId>.webp`. The `localImage` field gives this repository-relative path. Each image is a lossless WebP of the annotated region, reduced when necessary to fit within 384 × 384 pixels. Multiple annotations may share the same image. The original articles and the crops remain outside the public distribution.

On a machine with the private crops, open `00-来源.html` inside any design folder to see each image next to its citation. The local research copy also has a cross-design viewer, `browse.html`. Public readers can use [the design examples](../designs/) to inspect component renderings. Model inputs and scoring are independent of these local files.

Run `node scripts/glyph-sources.mjs --check` from the repository root to check the source tables. Omit `--check` to regenerate the tables. Add `--local` only with the complete private crop collection to generate the local image pages.
