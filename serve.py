#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Serve MR GLASS locally. Only POST /api/frame reads the connected display."""
import json
import mimetypes
import re
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ADDRESS = ("127.0.0.1", 8462)
HOST = "%s:%d" % ADDRESS
ORIGIN = "http://" + HOST
FRAME_LOCK = threading.Lock()
STATIC = re.compile(r"(?:index\.html|style\.css|logo\.svg|[A-Za-z0-9_-]+\.js|(?:assets|images|skins)/[a-zA-Z0-9_/-]+\.(?:webp|png|jpg|jpeg))")
BUSY = "Mayhem is busy. Disconnect other serial clients, including Mayhem Hub, and try again."


class Problem(Exception):
    def __init__(self, status, reason):
        super().__init__(reason)
        self.status = status


def reply(port, echo, timeout, limit):
    """Only return a bounded, complete echoed Mayhem shell response."""
    deadline = time.monotonic() + timeout
    data = bytearray()
    while time.monotonic() < deadline:
        data.extend(port.read(min(8192, max(1, port.in_waiting))))
        if len(data) > limit:
            raise Problem(502, "Unexpectedly long response from the PortaPack.")
        if data.endswith(b"ch> "):
            body = bytes(data[:-4]).strip()
            if not body:
                data.clear()
                continue
            lines = body.splitlines()
            if lines[0].strip() != echo:
                raise Problem(502, "Unexpected serial response. Return to the Mayhem menu and retry.")
            return lines[1:]
    raise Problem(504, "Mayhem did not finish responding. Check the cable and try again.")


def read_screen(port):
    time.sleep(0.45)
    port.reset_input_buffer()
    port.write(b"info\r")
    info = b"\n".join(reply(port, b"info", 5, 8192))
    match = re.search(rb"(?m)^Mayhem Version:[ \t]*([ -~]{1,112})$", info)
    if not match or not match[1].strip():
        raise Problem(409, "Mayhem firmware could not be verified.")
    port.write(b"screenframe\r")
    rows = reply(port, b"screenframe", 42, 470000)
    if len(rows) != 321 or rows[-1] != b"ok" or not all(
        re.fullmatch(rb"[A-Fa-f0-9]{1440}", line) for line in rows[:-1]
    ):
        raise Problem(502, "Expected a complete 240 × 320 Mayhem screen. Check firmware support.")
    return match[1].strip().decode("ascii"), b"\n".join(rows[:-1])


def capture():
    try:
        import serial
        from serial.tools import list_ports
    except ImportError:
        raise Problem(503, "Install pyserial to enable USB screen capture.") from None

    found = [p.device for p in list_ports.comports()
             if (p.vid, p.pid) == (0x1D50, 0x6018) and "mayhem" in (p.product or "").lower()]
    if not found:
        raise Problem(404, "No Mayhem serial device found. Use a USB data cable with Mayhem running.")
    if len(found) > 1:
        raise Problem(409, "Connect only one Mayhem device for screen capture.")
    device = found[0]
    # A Web Serial client need not honour advisory flock locks. Check before opening.
    if sys.platform.startswith("linux"):
        try:
            check = subprocess.run(["fuser", device], capture_output=True, timeout=2)
        except (OSError, subprocess.TimeoutExpired):
            raise Problem(503, "Cannot verify serial access. Check that fuser is installed.") from None
        if check.returncode == 0:
            raise Problem(409, BUSY)
        if check.returncode != 1 or check.stderr.strip():
            raise Problem(503, "Could not check serial access. Close any other device clients.")
    try:
        with serial.Serial(device, baudrate=115200, exclusive=True, timeout=.2, write_timeout=2) as port:
            if sys.platform.startswith("linux"):
                import fcntl
                import termios
                fcntl.ioctl(port.fileno(), termios.TIOCEXCL)
            return read_screen(port)
    except (serial.SerialException, OSError):
        raise Problem(503, "Serial connection unavailable. Check permissions, USB cable and other clients.") from None


class Handler(BaseHTTPRequestHandler):
    server_version = "MR-GLASS"
    timeout = 8

    def send(self, code, data, mime, version=None):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
        if version:
            self.send_header("X-Mayhem-Version", version)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def problem(self, code, message):
        self.send(code, json.dumps({"error": message}).encode(), "application/json")

    def do_GET(self):
        if self.headers.get_all("Host") != [HOST]:
            return self.problem(403, "Local access only.")
        name = self.path.partition("?")[0].removeprefix("/") or "index.html"
        if not STATIC.fullmatch(name):
            return self.problem(404, "Unknown asset.")
        try:
            path = ROOT / name
            if path.resolve() != path or not path.is_file():
                return self.problem(404, "Unknown asset.")
            data = path.read_bytes()
        except OSError:
            return self.problem(404, "Unavailable asset.")
        self.send(200, data, mimetypes.guess_type(name)[0] or "application/octet-stream")

    do_HEAD = do_GET

    def do_POST(self):
        if self.path != "/api/frame":
            return self.problem(404, "Unknown endpoint.")
        if any(self.headers.get_all(k) != [v] for k, v in (
            ("Host", HOST), ("Origin", ORIGIN), ("X-MR-Glass", "1")
        )):
            return self.problem(403, "Only the local MR GLASS editor can request a frame.")
        if len(self.headers.get_all("Content-Type", [])) != 1 or self.headers.get_content_type() != "application/json":
            return self.problem(415, "Expected application/json.")
        length = self.headers.get("Content-Length", "0")
        if ("Transfer-Encoding" in self.headers or len(self.headers.get_all("Content-Length", [])) > 1
                or not re.fullmatch(r"[0-9]{1,3}", length) or int(length) > 64):
            return self.problem(400, "Unexpected request body.")
        try:
            data = self.rfile.read(int(length))
            if len(data) != int(length) or (data and json.loads(data) != {}):
                return self.problem(400, "This endpoint takes no arguments.")
        except (ValueError, OSError):
            return self.problem(400, "Expected an empty JSON object.")
        if not FRAME_LOCK.acquire(blocking=False):
            return self.problem(409, BUSY)
        try:
            version, frame = capture()
        except Problem as err:
            return self.problem(err.status, str(err))
        except Exception:
            return self.problem(500, "Local screen capture failed.")
        finally:
            FRAME_LOCK.release()
        self.send(200, frame, "text/plain; charset=us-ascii", version)


if __name__ == "__main__":
    with ThreadingHTTPServer(ADDRESS, Handler) as server:
        print("MR GLASS is available at " + ORIGIN, flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
