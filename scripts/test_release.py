"""Small regression tests for installed data and the public task-to-code index."""
import hashlib
import io
import json
import unittest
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
        designs = read("dataset/designs.json")
        tasks = read("benchmark/tasks.json")
        index = read("dataset/index.json")
        self.assertEqual((len(designs), len(tasks)), (612, 571))
        self.assertEqual(set(designs), set(index))
        instances = read("dataset/instances.json")
        self.assertEqual(len(instances), 14826)
        self.assertEqual(set(v["designId"] for v in instances.values()), set(index))
        self.assertEqual(sum(not x["variants"] for x in index.values()), 43)
        for design, entry in index.items():
            if not entry["variants"]:
                self.assertEqual(read(entry["input"])["design"], design)
                self.assertEqual(instances[entry["instance"]]["designId"],design)
                if entry["example"]:
                    self.assertTrue((ROOT / entry["example"]).is_file())
                else:
                    self.assertIn(design, ("matchpad-metaphor", "chung-rugby-sorting"))
                self.assertTrue((ROOT / entry["source"]).is_file())
        variants = {(d,v) for d,obj in index.items() for v in obj["variants"]}
        self.assertEqual({(row["designId"],row.get("variant","default")) for row in tasks.values()}, variants)
        self.assertEqual(len(variants), len(tasks))
        self.assertEqual(set(tasks),set(read("experiments/input-digests.json")))
        for key, selector in tasks.items():
            self.assertLessEqual(set(selector),{"designId","variant"})
            design = selector["designId"]
            obj = index[design]["variants"][selector.get("variant","default")]
            task = read(obj["reference"])
            self.assertEqual(instances[task["frozenAnchor"]]["designId"],design)
            self.assertIn("fields", read(obj["domain"]))
            self.assertRegex(task["bundle"], r"^bundles/[a-f0-9]{64}\.js$")
            for path in obj["related"]:
                self.assertTrue((ROOT / path).is_file())
            self.assertTrue((ROOT / obj["source"]).is_file())
            self.assertEqual(hashlib.sha256((ROOT / obj["contract"]).read_bytes()).hexdigest(), task["contractSHA256"])
            self.assertEqual(read(obj["contract"])["design"], key)
            if task["localAssets"]:
                self.assertIsNone(obj["example"])
            else:
                self.assertEqual(hashlib.sha256((ROOT / obj["example"]).read_bytes()).hexdigest(), task["imageSHA256"])
            page = (ROOT / obj["contract"]).with_name("README.md").read_text("utf8")
            self.assertIn(Path(obj["source"]).name, page)
            self.assertIn("contract.json", page)
            self.assertIn(key, page)
            self.assertIn("](contract.json)", page)
            if obj["example"]:
                self.assertIn("](example.png)", page)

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
