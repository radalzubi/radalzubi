"""Serve the local portfolio with byte seeking for the MP4 player. Loopback only."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import sys

DOCS = Path(__file__).resolve().parent / "docs"


def byte_range(header, length):
    """Return inclusive byte offsets. Chrome uses open-ended single ranges."""
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", header.strip())
    if not match or not any(match.groups()) or not length:
        return None
    left, right = match.groups()
    if left:
        start = int(left)
        end = min(int(right), length - 1) if right else length - 1
    else:
        start, end = max(0, length - int(right)), length - 1
    return (start, end) if 0 <= start <= end else None


class FilmHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        target = Path(self.translate_path(self.path)).resolve()
        if not target.is_relative_to(DOCS):
            return self.send_error(404)
        if target.suffix != ".mp4" or not target.is_file():
            return super().do_GET()
        size = target.stat().st_size
        header = self.headers.get("Range")
        span = byte_range(header, size) if header else (0, size - 1)
        if not span:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        start, end = span
        self.send_response(206 if header else 200)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        if header:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        with target.open("rb") as media:
            media.seek(start)
            while media.tell() <= end:
                data = media.read(min(128 * 1024, end + 1 - media.tell()))
                if not data:
                    break
                try:
                    self.wfile.write(data)
                except (BrokenPipeError, ConnectionResetError):
                    break  # A browser can abandon the active range during a seek.


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8235
    with ThreadingHTTPServer(("127.0.0.1", port), partial(FilmHandler, directory=str(DOCS))) as server:
        server.serve_forever()
