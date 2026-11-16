#!/usr/bin/env python3
"""Local preview server that matches the site's clean URL behavior."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


SITE_ROOT = (Path(__file__).parent.parent / "site").resolve()


class PreviewHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        request_path = urlsplit(path).path

        if request_path == "/":
            request_path = "/index.html"
        elif request_path.endswith("/"):
            request_path = f"{request_path.rstrip('/')}.html"
        elif "." not in Path(request_path).name:
            request_path = f"{request_path}.html"

        resolved = (SITE_ROOT / request_path.lstrip("/")).resolve()
        if SITE_ROOT not in resolved.parents and resolved != SITE_ROOT:
            return str(SITE_ROOT / "404.html")
        return str(resolved)

    def do_GET(self):
        if urlsplit(self.path).path == "/timeline":
            self.send_response(307)
            self.send_header("Location", "/apply")
            self.end_headers()
            return
        super().do_GET()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 3000), PreviewHandler).serve_forever()
