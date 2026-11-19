#!/usr/bin/env python3
"""Vendor Pyodide wheels for the DataVerse labs.

Downloads the exact wheel files listed in public/vendor/pyodide/pyodide-lock.json
from the official Pyodide CDN (v0.27.7) into public/vendor/pyodide/, verifying
each file's sha256 against the lock so runs stay offline-friendly and tamper-
checked — mirroring how the existing numpy wheel was vendored.
"""
import hashlib
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = "/home/z/my-project/public/vendor/pyodide"
CDN = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"

# Packages required by the redesigned labs.
WANTED = {
    # pandas lab
    "pandas", "python-dateutil", "pytz", "six",
    # statistics lab (scipy.stats) + shared deps
    "scipy", "openblas",
    # data visualization lab (matplotlib in the browser)
    "matplotlib", "matplotlib-pyodide", "contourpy", "cycler", "fonttools",
    "kiwisolver", "packaging", "pillow", "pyparsing",
    # machine learning lab
    "scikit-learn", "joblib", "threadpoolctl",
}

with open(f"{ROOT}/pyodide-lock.json") as f:
    lock = json.load(f)
packages = lock["packages"]


def fetch(name: str) -> tuple[str, str, str]:
    pkg = packages[name]
    fname = pkg["file_name"]
    expected = pkg["sha256"]
    url = CDN + fname
    with urllib.request.urlopen(url, timeout=120) as r:
        data = r.read()
    digest = hashlib.sha256(data).hexdigest()
    if digest != expected:
        return (name, fname, f"HASH MISMATCH expected {expected} got {digest}")
    with open(f"{ROOT}/{fname}", "wb") as f:
        f.write(data)
    return (name, fname, f"ok {len(data)/1e6:.1f}MB")


missing = [n for n in WANTED if n not in packages]
if missing:
    print("NOT IN LOCK:", missing)
    sys.exit(1)

results = {}
with ThreadPoolExecutor(max_workers=6) as ex:
    futs = {ex.submit(fetch, n): n for n in sorted(WANTED)}
    for fut in as_completed(futs):
        name, fname, status = fut.result()
        results[name] = status
        print(f"{name:20s} {status}")

bad = {n: s for n, s in results.items() if not s.startswith("ok")}
print()
print("FAILURES:", bad if bad else "none — all wheels vendored and hash-verified")
sys.exit(1 if bad else 0)
