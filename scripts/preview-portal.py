"""Build and serve the GitHub Pages site locally under /AI-Web-Lab/."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from pages import ROOT, SITE_PATH, build_pages


class PagesPreviewHandler(SimpleHTTPRequestHandler):
    # Windows may register .mjs as text/plain. Browsers require a JavaScript MIME type.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "text/javascript",
        ".js": "text/javascript",
        ".webp": "image/webp",
    }

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            error_page = Path(self.directory) / SITE_PATH.strip("/") / "404.html"
            if error_page.is_file():
                body = error_page.read_bytes()
                self.send_response(404)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(body)
                return
        super().send_error(code, message, explain)


def serve(preview, port):
    handler = partial(PagesPreviewHandler, directory=preview)
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"AI-Web-Lab: http://127.0.0.1:{server.server_port}{SITE_PATH}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--site-dir", type=Path, help="Serve an existing build parent containing AI-Web-Lab/")
    args = parser.parse_args()
    if args.site_dir:
        preview = args.site_dir.resolve()
        if not (preview / SITE_PATH.strip("/") / "version.json").is_file():
            parser.error("--site-dir must contain a built AI-Web-Lab/ directory")
        serve(preview, args.port)
        return

    with TemporaryDirectory(prefix=".portal-preview-", dir=ROOT) as directory:
        preview = Path(directory)
        build_pages(preview / SITE_PATH.strip("/"))
        serve(preview, args.port)


if __name__ == "__main__":
    main()
