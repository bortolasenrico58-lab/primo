import json
import re
import shutil
import subprocess
import sys
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
UPLOAD_DIR = ROOT / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


def desktop_dir() -> Path:
    desktop = Path.home() / "Desktop"
    return desktop if desktop.exists() else ROOT


def safe_name(name: str) -> str:
    name = Path(name).name
    name = re.sub(r"[^A-Za-z0-9._-]", "_", name)
    return name or "video.mp4"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status: int, data: dict):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/upload":
            self.handle_upload(parsed)
        elif parsed.path == "/api/clip":
            self.handle_clip()
        else:
            self.send_json(404, {"ok": False, "error": "Endpoint non trovato"})

    def handle_upload(self, parsed):
        name = safe_name(parse_qs(parsed.query).get("name", ["video.mp4"])[0])
        length = int(self.headers.get("Content-Length", 0))
        target = UPLOAD_DIR / name
        with target.open("wb") as file:
            remaining = length
            while remaining > 0:
                chunk = self.rfile.read(min(1024 * 1024, remaining))
                if not chunk:
                    break
                file.write(chunk)
                remaining -= len(chunk)
        self.send_json(200, {"ok": True, "video": name})

    def handle_clip(self):
        length = int(self.headers.get("Content-Length", 0))
        try:
            payload = json.loads(self.rfile.read(length))
            video = safe_name(payload["video"])
            start = float(payload["start"])
            end = float(payload["end"])
        except Exception:
            self.send_json(400, {"ok": False, "error": "Richiesta non valida"})
            return

        if end <= start:
            self.send_json(400, {"ok": False, "error": "Fine taglio non valida"})
            return

        source = UPLOAD_DIR / video
        if not source.exists():
            self.send_json(404, {"ok": False, "error": "Video non trovato"})
            return

        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            self.send_json(500, {"ok": False, "error": "FFmpeg non installato"})
            return

        output = desktop_dir() / f"clip_{datetime.now().strftime('%Y%m%d_%H%M%S')}.mp4"
        command = [
            ffmpeg,
            "-y",
            "-i",
            str(source),
            "-ss",
            str(start),
            "-to",
            str(end),
            "-map",
            "0:v:0?",
            "-map",
            "0:a:0?",
            "-c:v",
            "libx264",
            "-c:a",
            "aac",
            "-pix_fmt",
            "yuv420p",
            str(output),
        ]
        result = subprocess.run(command, capture_output=True, text=True)
        if result.returncode != 0:
            self.send_json(500, {
                "ok": False,
                "error": "Errore FFmpeg",
                "details": result.stderr[-1000:],
            })
            return

        self.send_json(200, {"ok": True, "path": str(output)})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Server locale su http://127.0.0.1:{port}")
    server.serve_forever()
