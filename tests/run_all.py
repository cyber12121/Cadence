"""Discover and run all runnable Node and Python tests in tests/.

Usage:
    python tests/run_all.py

Runs from the repository root using stdlib only. Skips helper/fixture modules
and any test whose required tooling (Node, JDK, Android SDK env + Gson jar,
ffmpeg, Chromium/Chrome browser, build/ dir, or connected Android device) is
missing. Prints a per-test PASS/FAIL/SKIP line plus a summary count and exits
0 iff zero tests failed.
"""
from __future__ import annotations

import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parent.parent
TESTS_DIR = ROOT / "tests"

# Known helper/fixture modules (not standalone tests) and this runner itself.
HELPERS: dict[str, str] = {
    "device.js": "browser/VM test double loaded by tests and render.py",
    "screens.js": "UI fixture definitions loaded by render.py and ui_test.js",
    "render.py": "fixture gallery and Edge screenshot generator",
    "run_all.py": "this test runner",
}

DEFAULT_TIMEOUT_SECONDS = 180
BROWSER_TIMEOUT_SECONDS = 600
FAILURE_TAIL_LINES = 25


def find_node() -> str | None:
    return shutil.which("node")


def find_ffmpeg() -> str | None:
    return shutil.which("ffmpeg")


def find_jdk() -> tuple[Path | None, str | None]:
    java_home = os.environ.get("JAVA_HOME")
    if not java_home:
        return None, "JAVA_HOME is not set"
    bin_dir = Path(java_home) / "bin"
    ext = ".exe" if os.name == "nt" else ""
    if not (bin_dir / f"javac{ext}").is_file() or not (bin_dir / f"java{ext}").is_file():
        return None, f"javac/java not found in {bin_dir}"
    return bin_dir, None


def find_sdk() -> tuple[Path | None, str | None]:
    raw = os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT")
    if not raw:
        return None, "ANDROID_HOME / ANDROID_SDK_ROOT is not set"
    sdk = Path(raw)
    if not sdk.is_dir():
        return None, f"Android SDK directory not found ({sdk})"
    return sdk, None


def find_gson(sdk_dir: Path | None) -> Path | None:
    if sdk_dir is not None:
        cmdline = sdk_dir / "cmdline-tools"
        if cmdline.is_dir():
            hit = next(cmdline.rglob("gson-*.jar"), None)
            if hit:
                return hit
    gradle_home = Path(os.environ.get("GRADLE_USER_HOME") or (Path.home() / ".gradle"))
    dists = gradle_home / "wrapper" / "dists"
    if dists.is_dir():
        hit = next(dists.glob("gradle-*/**/lib/gson-*.jar"), None)
        if hit:
            return hit
    return None


def find_browser() -> str | None:
    env_browser = os.environ.get("CADENCE_BROWSER")
    if env_browser:
        if Path(env_browser).is_file():
            return env_browser
        return shutil.which(env_browser)
    for candidate in ("chromium", "google-chrome"):
        found = shutil.which(candidate)
        if found:
            return found
    win_chrome = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    if win_chrome.is_file():
        return str(win_chrome)
    return None


def safe_print(text: str) -> None:
    encoding = sys.stdout.encoding or "utf-8"
    print(text.encode(encoding, errors="replace").decode(encoding, errors="replace"), flush=True)


def check_python_dependencies(path: Path, text: str) -> tuple[bool, list[str], int]:
    """Return (is_browser_test, missing_reasons, timeout_seconds)."""
    missing: list[str] = []
    timeout = DEFAULT_TIMEOUT_SECONDS
    is_browser = False

    # Physical Android device smoke test (never auto-run on host).
    if path.name == "phone_check.py" or ("uiautomator" in text and "adb" in text.lower()):
        missing.append("requires connected Android device (Redmi Note 7 Pro) via adb and pinned APK")
        return False, missing, timeout

    if "CADENCE_BROWSER" in text or re.search(r"google-chrome|chromium", text):
        is_browser = True
        timeout = BROWSER_TIMEOUT_SECONDS
        if not find_browser():
            missing.append("no Chromium/Chrome browser found (set CADENCE_BROWSER or install Chrome)")

    if "JAVA_HOME" in text or re.search(r"\bjavac\b", text):
        _, reason = find_jdk()
        if reason:
            missing.append(reason)

    needs_sdk_env = "ANDROID_HOME" in text or "ANDROID_SDK_ROOT" in text
    needs_gson = "gson-*.jar" in text
    if needs_sdk_env or needs_gson:
        sdk, sdk_reason = find_sdk()
        if needs_sdk_env and sdk_reason:
            missing.append(sdk_reason)
        if needs_gson and not find_gson(sdk):
            missing.append("missing gson-*.jar (in Android SDK cmdline-tools or Gradle wrapper cache)")

    if re.search(r"TemporaryDirectory\s*\(\s*dir\s*=\s*root\s*/\s*['\"]build['\"]", text):
        build_dir = ROOT / "build"
        if not build_dir.is_dir():
            try:
                build_dir.mkdir(parents=True, exist_ok=True)
            except OSError as exc:
                missing.append(f"cannot create build/ directory for temporary test files: {exc}")

    if re.search(r"subprocess\.\w+\(\s*\[\s*['\"]node['\"]", text):
        if not find_node():
            missing.append("node is not installed or not on PATH")

    if re.search(r"subprocess\.\w+\(\s*\[\s*['\"]ffmpeg['\"]", text):
        if not find_ffmpeg():
            missing.append("ffmpeg is not installed or not on PATH")

    return is_browser, missing, timeout


def classify_file(path: Path, node_exe: str | None) -> tuple[str, list[str] | None, str | None, int]:
    """Classify a file in tests/.

    Returns (kind, cmd, reason, timeout) where kind is one of:
      'helper' - non-test support module (ignored in pass/fail/skip totals)
      'run'    - runnable test command
      'skip'   - test skipped due to missing tooling / device requirement
    """
    name = path.name
    if name in HELPERS:
        return "helper", None, HELPERS[name], DEFAULT_TIMEOUT_SECONDS

    text = path.read_text(encoding="utf-8", errors="replace")

    if path.suffix == ".js":
        looks_like_test = name == "test.js" or name.endswith("_test.js")
        if not looks_like_test:
            return "helper", None, "JS module does not follow *_test.js / test.js naming", DEFAULT_TIMEOUT_SECONDS
        if not node_exe:
            return "skip", None, "node is not installed or not on PATH", DEFAULT_TIMEOUT_SECONDS
        return "run", [node_exe, str(path.relative_to(ROOT))], None, DEFAULT_TIMEOUT_SECONDS

    if path.suffix == ".py":
        looks_like_test = name.endswith("_test.py") or name == "phone_check.py"
        if not looks_like_test:
            return "helper", None, "Python script does not follow *_test.py naming", DEFAULT_TIMEOUT_SECONDS
        _, missing, timeout = check_python_dependencies(path, text)
        if missing:
            return "skip", None, "; ".join(missing), timeout
        return "run", [sys.executable, str(path.relative_to(ROOT))], None, timeout

    return "helper", None, "not a .js or .py file", DEFAULT_TIMEOUT_SECONDS


def run_test(cmd: list[str], timeout: int) -> tuple[bool, float, str]:
    start = time.monotonic()
    try:
        proc = subprocess.run(
            cmd,
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
        )
    except subprocess.TimeoutExpired as exc:
        elapsed = time.monotonic() - start
        output = ""
        if exc.stdout:
            output = exc.stdout if isinstance(exc.stdout, str) else exc.stdout.decode("utf-8", errors="replace")
        return False, elapsed, (output + f"\nTimed out after {timeout}s").strip()
    except OSError as exc:
        elapsed = time.monotonic() - start
        return False, elapsed, f"Failed to execute {cmd[0]}: {exc}"
    elapsed = time.monotonic() - start
    return proc.returncode == 0, elapsed, proc.stdout or ""


def main() -> int:
    node_exe = find_node()
    candidates = sorted(
        (p for p in TESTS_DIR.iterdir() if p.is_file() and p.suffix in {".js", ".py"}),
        key=lambda p: (p.suffix, p.name),
    )

    helpers: list[str] = []
    passed = 0
    failed = 0
    skipped = 0

    for path in candidates:
        kind, cmd, reason, timeout = classify_file(path, node_exe)
        if kind == "helper":
            helpers.append(f"{path.name} ({reason})")
            continue
        if kind == "skip":
            skipped += 1
            safe_print(f"SKIP {path.name:<22} - {reason}")
            continue

        assert cmd is not None
        ok, elapsed, output = run_test(cmd, timeout)
        if ok:
            passed += 1
            safe_print(f"PASS {path.name:<22} ({elapsed:.2f}s)")
        else:
            failed += 1
            safe_print(f"FAIL {path.name:<22} ({elapsed:.2f}s)")
            lines = [line for line in output.splitlines() if line.strip()]
            for line in lines[-FAILURE_TAIL_LINES:]:
                safe_print(f"     {line}")

    if helpers:
        safe_print("")
        safe_print("Helpers/non-test files ignored: " + ", ".join(h.split(" ", 1)[0] for h in helpers))
    safe_print("")
    safe_print(f"Summary: {passed} passed, {failed} failed, {skipped} skipped")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
