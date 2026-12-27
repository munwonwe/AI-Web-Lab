"""Build and serve the GitHub Pages site locally under /AI-Web-Lab/."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from pages import ROOT, SITE_PATH, build_pages


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()

    with TemporaryDirectory(prefix=".portal-preview-", dir=ROOT) as directory:
        preview = Path(directory)
        build_pages(preview / SITE_PATH.strip("/"))

        handler = partial(SimpleHTTPRequestHandler, directory=preview)
        with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
            print(f"AI-Web-Lab: http://127.0.0.1:{server.server_port}{SITE_PATH}", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
