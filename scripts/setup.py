"""Install pinned Glyph2Code data. Uses only the Python standard library."""
import argparse
import hashlib
from http.client import HTTPException
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.1.0/"

def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def tree_hash(folder):
    dig = hashlib.sha256()
    for name in sorted(p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()):
        dig.update(f"{sha(folder / name)}  {name}\n".encode())
    return dig.hexdigest()

def unpack(archive, dest, prefix):
    with zipfile.ZipFile(archive) as z:
        for info in z.infolist():
            name = info.filename
            p = PurePosixPath(name)
            if (not name.startswith(prefix + "/") or "\\" in name or ":" in name
                    or ".." in p.parts or p.is_absolute() or p.as_posix() != name):
                raise ValueError(f"Invalid archive member {name}")
            target = dest / p
            target.parent.mkdir(exist_ok=True, parents=True)
            with z.open(info) as src, target.open("xb") as out:
                shutil.copyfileobj(src, out)

def fetch(url, target, expected=None):
    for attempt in range(3):
        offset = target.stat().st_size if target.exists() else 0
        req = urllib.request.Request(url)
        if offset:
            req.add_header("Range", f"bytes={offset}-")
        try:
            with urllib.request.urlopen(req, timeout=90) as src:
                # A server may ignore Range and send the entire archive again.
                if src.status == 206:
                    span = re.fullmatch(r"bytes (\d+)-(\d+)/(\d+)", src.headers.get("Content-Range", ""))
                    if not span or int(span[1]) != offset or int(span[2]) >= int(span[3]):
                        raise OSError("Unexpected download range")
                    total = int(span[3])
                elif src.status == 200:
                    offset = 0
                    total = int(src.headers.get("Content-Length", 0))
                else:
                    raise OSError(f"Unexpected HTTP status {src.status}")
                with target.open("ab" if offset else "wb") as out:
                    shutil.copyfileobj(src, out)
            if total and target.stat().st_size != total:
                raise OSError("Incomplete download")
            if expected and sha(target) != expected:
                # This file belongs to the private temporary staging directory.
                target.unlink()
                raise OSError("Downloaded archive checksum mismatch")
            return
        except (OSError, HTTPException):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)

def install(name, spec, args):
    path = ROOT / spec["path"]
    if path.is_dir() and tree_hash(path) in (spec["tree"], spec.get("englishTree")):
        print(f"{name}: verified {spec['count']} files")
        return
    if args.verify:
        raise SystemExit(f"{name}: missing or modified files in {path}")
    if path.exists():
        raise SystemExit(f"Unexpected contents in {path}. Move that directory aside before reinstalling.")
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as work:
        stage = Path(work)
        if name == "inputs" and args.generate:
            subprocess.run([sys.executable, "-B", str(ROOT/"evaluation/sampling/materialize.py"),
                            "--output", str(stage/spec["path"])], check=True)
        else:
            file = spec["file"]
            archive = (args.local or stage) / file
            if not args.local:
                print(f"Downloading {file} ...", flush=True)
                fetch(BASE + file, archive, spec["sha256"])
            if sha(archive) != spec["sha256"]:
                raise SystemExit(f"Archive checksum mismatch for {file}")
            unpack(archive, stage, spec["path"])
        candidate = stage/spec["path"]
        if name == "inputs" and not args.generate:
            for task, mapping in spec.get("valueAliases", {}).items():
                target = candidate / (task + ".json")
                body = target.read_bytes()
                for old, new in mapping.items():
                    body = body.replace(json.dumps(old, ensure_ascii=False).encode(), json.dumps(new).encode())
                target.write_bytes(body)
        if tree_hash(candidate) != spec.get("englishTree", spec["tree"]):
            raise SystemExit(f"Extracted data mismatch for {name}")
        candidate.rename(path)
        print(f"{name}: installed and verified {spec['count']} files")

if __name__ == "__main__":
    specs = json.loads((ROOT/"scripts/assets.json").read_bytes())
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--only", nargs="+", choices=sorted(specs), help="Default: all three packs")
    cli.add_argument("--local", type=Path, help="Use ZIPs in this directory instead of downloading")
    cli.add_argument("--verify", action="store_true", help="Only check already installed files")
    cli.add_argument("--generate", action="store_true", help="Regenerate the inputs locally instead of downloading them")
    args = cli.parse_args()
    for name in args.only or specs:
        install(name, specs[name], args)
