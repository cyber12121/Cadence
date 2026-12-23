"""Smoke-test a matching installed version or verify the legacy pinned 22.1 release.

Run with Python 3 on Windows. No uninstalls, permission grants, microphone use,
provider requests or data resets. UI snapshots stay in memory.
"""
import argparse
import hashlib
import os
from pathlib import Path
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
APK = ROOT / "build" / "Cadence-Live.apk"
DIGEST = "ff3e642f0c23abdc897dcff86c68bdbaa4fbebca2c32930ee0ab821c7d8cf0d8"
PACKAGE = "app.cadence.coach.live"
SDK = Path(os.environ.get("ANDROID_HOME") or Path.home() / "AppData/Local/Android/Sdk")
ADB = SDK / "platform-tools" / "adb.exe"


def adb(*args, timeout=22):
    proc = subprocess.run([str(ADB), *args], stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT, timeout=timeout)
    result = proc.stdout.decode("utf-8", "replace").strip()
    if proc.returncode:
        raise RuntimeError(result[-400:])
    return result


def connect():
    devices = [line.split() for line in adb("devices", "-l").splitlines()
               if re.search(r"\s+(device|unauthorized|offline)(?:\s|$)", line)]
    if len(devices) != 1 or not any(v.startswith("usb:") or v == "model:Redmi_Note_7_Pro"
                                    for v in devices[0]):
        raise RuntimeError("Connect exactly one Redmi Note 7 Pro by USB and authorize debugging.")
    if devices[0][1] != "device":
        raise RuntimeError("Unlock the phone and approve USB debugging, then retry.")
    serial = devices[0][0]
    def phone(*args, **kwargs):
        return adb("-s", serial, *args, **kwargs)
    model = phone("shell", "getprop", "ro.product.model")
    if model.lower() != "redmi note 7 pro":
        raise RuntimeError("Unexpected phone model. No changes made.")
    api = int(phone("shell", "getprop", "ro.build.version.sdk"))
    print("Connected", model, "API", api, flush=True)
    if api < 26:
        raise RuntimeError("Requires Android 8.0 or newer.")
    return phone


def version(phone):
    info = phone("shell", "dumpsys", "package", PACKAGE)
    code = re.search(r"\bversionCode=(\d+)", info)
    name = re.search(r"\bversionName=([^\s]+)", info)
    return (int(code[1]) if code else 0, name[1] if name else "absent")


def foreground(phone):
    info = phone("shell", "dumpsys", "window", "windows")
    if "mCurrentFocus=" not in info:
        info = phone("shell", "dumpsys", "window")
    if not re.search(r"mCurrentFocus=.*?" + re.escape(PACKAGE) + r"/", info):
        raise RuntimeError("Cadence is not in focus. Unlock the phone or review the system prompt.")


def screen(phone):
    time.sleep(0.65)
    foreground(phone)
    raw = phone("exec-out", "uiautomator", "dump", "/dev/tty")
    start, end = raw.find("<hierarchy"), raw.rfind("</hierarchy>")
    if start < 0 or end < 0:
        raise RuntimeError("Android did not return a UI hierarchy.")
    tree = ET.fromstring(raw[start:end+12])
    return [node for node in tree.iter("node") if node.get("package") == PACKAGE]


def matches(node, label):
    return any(v == label or v.startswith(label + " ") for v in
               (" ".join(node.get(k, "").split()) for k in ("text", "content-desc")))


def check(nodes, *labels):
    if not any(matches(node, label) for node in nodes for label in labels):
        raise RuntimeError("Could not verify " + " / ".join(labels))
    print("PASS", labels[0], flush=True)


def tap(phone, nodes, label):
    hits = []
    for node in nodes:
        if node.get("enabled") != "true" or not matches(node, label):
            continue
        if node.get("clickable") != "true" and node.get("class") != "android.widget.Button":
            continue
        bounds = list(map(int, re.findall(r"-?\d+", node.get("bounds", ""))))
        if len(bounds) == 4:
            x, y, right, bottom = bounds
            if x >= 0 and y >= 0 and right > x and bottom > y:
                hits.append(((x+right)//2, (y+bottom)//2))
    if len(hits) != 1:
        raise RuntimeError("No unique visible button for " + label)
    foreground(phone)
    phone("shell", "input", "tap", *map(str, hits[0]))
    return screen(phone)


def run():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--installed-current", action="store_true", help="Check installed Gradle version and navigation only, without installing")
    mode.add_argument("--install", action="store_true", help="Install the pinned release first")
    mode.add_argument("--check-file", action="store_true", help="Verify local file only")
    args = parser.parse_args()
    if args.installed_current:
        settings = (ROOT / "app/build.gradle").read_text(encoding="utf8")
        expected = (int(re.search(r"versionCode\s+(\d+)", settings)[1]),
                    re.search(r"versionName\s+'([^']+)'", settings)[1])
        phone = connect()
        if version(phone) != expected:
            raise RuntimeError("Installed version differs from Gradle. No installation attempted.")
        print("Version matches Gradle", expected, "Source correspondence unverified.", flush=True)
        launch = phone("shell", "am", "start", "-W", "-n", PACKAGE + "/app.cadence.coach.MainActivity")
        if "Status: ok" not in launch:
            raise RuntimeError("Launch was not confirmed.")
        time.sleep(2)
        nodes = screen(phone)
        check(nodes, "Today")
        for tab, labels in [
            ("Practice", ("Live speaking", "Surprise me")),
            ("Progress", ("Overview", "Mistakes", "History")),
            ("Settings", ("Learning", "Data and backup")),
            ("Today", ("Today\u2019s lesson", "Start lesson", "Continue lesson", "Lesson complete")),
        ]:
            nodes = tap(phone, nodes, tab)
            check(nodes, *labels)
        print("PASS installed navigation only. This does not verify unbuilt changes.")
        return
    if hashlib.sha256(APK.read_bytes()).hexdigest() != DIGEST:
        raise RuntimeError("APK differs from the verified 22.1 release. Stopping.")
    print("PASS verified release SHA-256", flush=True)
    if args.check_file:
        return
    phone = connect()
    code, name = version(phone)
    print("Current Cadence Live version", name, code, flush=True)
    if code > 35:
        raise RuntimeError("A newer version is installed. No downgrade attempted.")
    if args.install:
        print("Installing update. Approve the Cadence prompt on the phone if shown.", flush=True)
        result = phone("install", "-r", str(APK), timeout=160)
        if "Success" not in result:
            raise RuntimeError(result[-400:])
    if version(phone) != (35, "22.1"):
        raise RuntimeError("Cadence Live 22.1 was not verified.")
    print("PASS installed 22.1 (35)", flush=True)
    launch = phone("shell", "am", "start", "-W", "-n", PACKAGE + "/app.cadence.coach.MainActivity")
    if "Status: ok" not in launch:
        raise RuntimeError("Launch was not confirmed.")
    print("PASS launch", flush=True)
    time.sleep(2)
    nodes = screen(phone)
    check(nodes, "Today")
    nodes = tap(phone, nodes, "Practice")
    check(nodes, "Surprise me")
    nodes = tap(phone, nodes, "Skills")
    check(nodes, "Video immersion")
    nodes = tap(phone, nodes, "Sound pairs")
    check(nodes, "Hear the difference")
    foreground(phone)
    phone("shell", "input", "keyevent", "KEYCODE_BACK")
    nodes = screen(phone)
    nodes = tap(phone, nodes, "Video immersion")
    check(nodes, "Choose a video")
    foreground(phone)
    phone("shell", "input", "keyevent", "KEYCODE_BACK")
    nodes = tap(phone, screen(phone), "Exams")
    check(nodes, "Practice exams")
    nodes = tap(phone, nodes, "All")
    nodes = tap(phone, nodes, "Progress")
    check(nodes, "7 days", "30 days", "All time", "Speaking journal")
    nodes = tap(phone, nodes, "Settings")
    check(nodes, "Voice and pace", "Daily lesson", "Tutor preferences")
    nodes = tap(phone, nodes, "Today")
    nodes = tap(phone, nodes, "Speaking shortcuts")
    check(nodes, "Live speaking", "Set up live speaking", "Surprise me")
    print("PASS device navigation smoke test", flush=True)


if __name__ == "__main__":
    try:
        run()
    except (RuntimeError, OSError, subprocess.TimeoutExpired, ET.ParseError, ValueError) as error:
        sys.exit("Stopped: " + str(error))
