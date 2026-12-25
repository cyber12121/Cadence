"""Measure Android cold-start latency for Cadence Live on a connected device before optimising.

Runs `adb shell am start -W -S app.cadence.coach.live/.MainActivity` across N cold launches
(force-stopping the package before each run) and prints TotalTime / WaitTime stats alongside
the current static asset budget (CSS/JS counts and byte sizes).

Usage:
    python tests/cold_start_bench.py --runs 5
    python tests/cold_start_bench.py --adb C:\\Scrcpy\\scrcpy-win64-v3.3.4\\adb.exe --runs 5
"""
from __future__ import annotations

import argparse
import os
import pathlib
import re
import shutil
import statistics
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "app" / "src" / "main" / "assets"
PACKAGE = "app.cadence.coach.live"
COMPONENT = f"{PACKAGE}/app.cadence.coach.MainActivity"


def find_adb(explicit: str | None) -> str | None:
    if explicit and pathlib.Path(explicit).is_file():
        return explicit
    found = shutil.which("adb")
    if found:
        return found
    candidates = [
        pathlib.Path(os.environ.get("ANDROID_HOME", "")) / "platform-tools" / "adb.exe",
        pathlib.Path(os.environ.get("LOCALAPPDATA", "")) / "Android" / "Sdk" / "platform-tools" / "adb.exe",
        pathlib.Path(r"C:\Scrcpy\scrcpy-win64-v3.3.4\adb.exe"),
    ]
    for c in candidates:
        try:
            if c.is_file():
                return str(c)
        except OSError:
            continue
    return None


def asset_budget() -> dict:
    html = (ASSETS / "index.html").read_text(encoding="utf-8")
    css_files = re.findall(r'<link\s+rel="stylesheet"\s+href="([^"]+)"', html)
    js_files = re.findall(r'<script\s+src="([^"]+)"', html)
    css_bytes = sum((ASSETS / f).stat().st_size for f in css_files if (ASSETS / f).is_file())
    js_bytes = sum((ASSETS / f).stat().st_size for f in js_files if (ASSETS / f).is_file())
    main_java = (ROOT / "app" / "src" / "main" / "java" / "app" / "cadence" / "coach" / "MainActivity.java").read_text(
        encoding="utf-8"
    )
    return {
        "css_count": len(css_files),
        "css_bytes": css_bytes,
        "js_count": len(js_files),
        "js_bytes": js_bytes,
        "load_no_cache": "LOAD_NO_CACHE" in main_java,
    }


def adb_cmd(adb: str, serial: str | None, *args: str) -> subprocess.CompletedProcess:
    cmd = [adb]
    if serial:
        cmd += ["-s", serial]
    cmd += list(args)
    return subprocess.run(cmd, capture_output=True, text=True, check=False)


def main() -> int:
    parser = argparse.ArgumentParser(description="Measure Cadence Live cold-start time on Android.")
    parser.add_argument("--runs", type=int, default=5, help="Number of cold-start launches (default: 5)")
    parser.add_argument("--adb", default=None, help="Path to adb executable")
    parser.add_argument("--serial", default=None, help="Optional ADB device serial")
    args = parser.parse_args()

    budget = asset_budget()
    print(
        f"Static asset budget: {budget['js_count']} deferred scripts ({budget['js_bytes'] / 1024:.1f} KB), "
        f"{budget['css_count']} CSS files ({budget['css_bytes'] / 1024:.1f} KB), "
        f"LOAD_NO_CACHE={budget['load_no_cache']}"
    )

    adb = find_adb(args.adb)
    if not adb:
        print("SKIP: adb executable not found. Pass --adb <path> when Redmi is connected.")
        return 0

    devs = adb_cmd(adb, None, "devices")
    online = [
        line.split("\t")[0]
        for line in devs.stdout.splitlines()[1:]
        if "\tdevice" in line
    ]
    if not online:
        print("SKIP: no online ADB device connected (connect Redmi and re-run).")
        return 0
    serial = args.serial or online[0]
    print(f"Device: {serial} ({args.runs} cold starts)")

    totals: list[int] = []
    waits: list[int] = []
    for i in range(1, args.runs + 1):
        adb_cmd(adb, serial, "shell", "am", "force-stop", PACKAGE)
        time.sleep(0.6)
        res = adb_cmd(adb, serial, "shell", "am", "start", "-W", "-S", COMPONENT)
        m_tot = re.search(r"TotalTime:\s*(\d+)", res.stdout)
        m_wait = re.search(r"WaitTime:\s*(\d+)", res.stdout)
        if not m_tot:
            print(f"  run {i}: failed to parse am start output:\n{res.stdout}\n{res.stderr}", file=sys.stderr)
            return 1
        tot = int(m_tot.group(1))
        wt = int(m_wait.group(1)) if m_wait else tot
        totals.append(tot)
        waits.append(wt)
        print(f"  run {i}: TotalTime={tot} ms, WaitTime={wt} ms")
        time.sleep(1.0)

    print(
        f"Summary ({len(totals)} runs): "
        f"TotalTime median={statistics.median(totals):.0f} ms, min={min(totals)} ms, max={max(totals)} ms | "
        f"WaitTime median={statistics.median(waits):.0f} ms"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
