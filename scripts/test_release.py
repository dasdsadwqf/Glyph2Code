"""Small regression tests for installed data and the public task-to-code index."""
import hashlib
import io
import re
import json
import unittest
from collections import Counter
from unittest.mock import patch
import tempfile
import zipfile
from pathlib import Path
import setup as assets

ROOT = Path(__file__).resolve().parents[1]

def read(path):
    return json.loads((ROOT / path).read_bytes())

class ReleaseTests(unittest.TestCase):
    def test_short_download(self):
        class Response(io.BytesIO):
            def __init__(self, body, start=0):
                super().__init__(body)
                self.status = 206 if start else 200
                self.headers = {"Content-Length": str(8 - start)}
                if start:
                    self.headers["Content-Range"] = f"bytes {start}-7/8"

        for second in (Response(b"efgh", 4), Response(b"abcdefgh")):
            with tempfile.TemporaryDirectory() as d, patch.object(assets.time, "sleep"), \
                    patch.object(assets.urllib.request, "urlopen", side_effect=[Response(b"abcd"), second]) as get:
                target = Path(d) / "pack"
                assets.fetch("https://example.org/pack", target)
                self.assertEqual(target.read_bytes(), b"abcdefgh")
                self.assertEqual(get.call_args.args[0].get_header("Range"), "bytes=4-")

    def test_catalog(self):
        tasks = read("benchmark/tasks.json")
        self.assertTrue((ROOT / "dataset/glyphs/index.json").is_file())
        instances = read("dataset/glyphs/index.json")
        index = read("dataset/designs/index.json")
        self.assertEqual((len(index), len(tasks)), (612, 571))
        self.assertEqual(len(instances), 14826)
        self.assertEqual(set(v["designId"] for v in instances.values()), set(index))
        self.assertEqual(sum(not x["variants"] for x in index.values()), 43)
        counts = Counter(row["designId"] for row in instances.values())
        owners = {}
        for design, entry in index.items():
            self.assertEqual(entry.get("file"), f"dataset/designs/{design}/design.json")
            doc = read(entry["file"])
            self.assertEqual(doc["designId"], design)
            self.assertEqual(set(doc["variants"]), set(entry["variants"]))
            desc = doc["description"]
            self.assertEqual(counts[design], desc["verifiedInstances"])
            self.assertIn("semantics", desc)
            for obj in (entry["variants"].values() if entry["variants"] else [entry]):
                owners.setdefault(obj["source"], set()).add(design)
                for file in [obj["source"], *obj.get("related", [])]:
                    self.assertTrue(file.startswith("dataset/designs/"), file)
                    self.assertTrue((ROOT / file).is_file(), file)
            if not entry["variants"]:
                self.assertEqual(doc["input"]["design"], design)
                self.assertEqual(instances[entry["instance"]]["designId"],design)
                if entry["example"]:
                    self.assertTrue((ROOT / entry["example"]).is_file())
                else:
                    self.assertIn(design, ("matchpad-metaphor", "chung-rugby-sorting"))
                self.assertTrue((ROOT / entry["source"]).is_file())
        for file, ids in owners.items():
            folder = "_shared" if len(ids) > 1 else next(iter(ids))
            self.assertTrue(file.startswith(f"dataset/designs/{folder}/"), file)
        images = set()
        for row in instances.values():
            asset = row["imageAssetId"]
            self.assertRegex(asset, r"^[a-f0-9]{64}$")
            self.assertEqual(row["localImage"], f"dataset/glyphs/{row['designId']}/{asset}.webp")
            images.add(row["localImage"])
        self.assertEqual(len(images), 14780)
        self.assertEqual(len(owners), 427)
        self.assertEqual(sum(len(ids) > 1 for ids in owners.values()), 91)
        for path in (ROOT / "dataset/glyphs").rglob("*"):
            self.assertNotIn(path.suffix.lower(), {".vue", ".ts", ".js", ".mjs"}, path)
        variants = {(d,v) for d,obj in index.items() for v in obj["variants"]}
        self.assertEqual({(row["designId"],row.get("variant","default")) for row in tasks.values()}, variants)
        self.assertEqual(len(variants), len(tasks))
        self.assertEqual(set(tasks),set(read("experiments/input-digests.json")))
        for key, selector in tasks.items():
            self.assertLessEqual(set(selector),{"designId","variant"})
            design = selector["designId"]
            obj = index[design]["variants"][selector.get("variant","default")]
            record = read(index[design]["file"])["variants"][selector.get("variant", "default")]
            task = record["reference"]
            self.assertEqual(instances[task["frozenAnchor"]]["designId"],design)
            self.assertIn("fields", record["domain"])
            self.assertRegex(task["bundle"], r"^bundles/[a-f0-9]{64}\.js$")
            for path in obj["related"]:
                self.assertTrue((ROOT / path).is_file())
            self.assertTrue((ROOT / obj["source"]).is_file())
            self.assertEqual(hashlib.sha256((json.dumps(record["contract"], ensure_ascii=False, indent=1) + "\n").encode()).hexdigest(), task["contractSHA256"])
            self.assertEqual(record["contract"]["design"], key)
            if task["localAssets"]:
                self.assertIsNone(obj["example"])
            else:
                self.assertEqual(hashlib.sha256((ROOT / obj["example"]).read_bytes()).hexdigest(), task["imageSHA256"])
            page_dir = (ROOT / index[design]["file"]).parent
            if "variant" in selector:
                page_dir /= selector["variant"]
            page = (page_dir / "README.md").read_text("utf8")
            self.assertIn(Path(obj["source"]).name, page)
            self.assertIn("design.json", page)
            self.assertIn(key, page)
            self.assertNotIn("](public-example/contract.json)", page)
            if obj["example"]:
                self.assertIn("](public-example/example.png)", page)

    def test_english_catalog(self):
        data = ROOT / "dataset"
        han = re.compile(r"[\u3400-\u9fff]")
        for path in data.rglob("*"):
            if path.suffix in (".md", ".json", ".vue", ".ts", ".js", ".mjs", ".txt"):
                self.assertNotRegex(path.read_text("utf8"), han, str(path))
        self.assertEqual(len(list((data / "designs").glob("*/design.json"))), 612)
        self.assertFalse(list((data / "designs").rglob("contract.json")))

    def test_crop_sources(self):
        instances = read("dataset/glyphs/index.json")
        expected = {}
        for key, row in instances.items():
            images = expected.setdefault(row["designId"], {})
            filename = Path(row["localImage"]).name
            images.setdefault(filename, []).append({
                "instanceId": key, **row["source"], "bbox": row["bbox"]
            })
        self.assertEqual(len(expected), 612)
        self.assertEqual(sum(map(len, expected.values())), 14780)
        for design, images in expected.items():
            folder = ROOT / "dataset/glyphs" / design
            self.assertTrue((folder / "sources.json").is_file(), design)
            self.assertEqual(read(folder / "sources.json"), {"designId": design, "images": images})
            self.assertFalse((folder / "README.md").exists(), design)
            self.assertFalse((folder / "00-来源.html").exists(), design)

    def test_archive_boundaries(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp)
            # On Windows the ZIP writer converts backslashes to forward slashes.
            for bad in ("../leak", "/absolute", "xs/../leak", r"xs\..\leak", "other/file"):
                with zipfile.ZipFile(d/"a.zip", "w") as z:
                    z.writestr(bad, "test")
                with self.assertRaises(ValueError):
                    assets.unpack(d/"a.zip", d/"test", "xs")
            self.assertFalse((d/"leak").exists())

    def test_integrity(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp)
            (d/"sample").write_bytes(b"exact\n")
            digest = assets.tree_hash(d)
            (d/"sample").write_bytes(b"edited")
            self.assertNotEqual(digest, assets.tree_hash(d))
            (d/"sample").rename(d/"changed")
            self.assertNotEqual(digest, assets.tree_hash(d))

if __name__ == "__main__":
    unittest.main()
