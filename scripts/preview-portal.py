"""Serve the portal and built projects at their existing URL paths."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copy2, copytree
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
PAGES_ORIGIN = "https://munwonwe.github.io"
STATIC_APP = "business-toolbox"
BUILT_APPS = ("hwaro-samjung", "Frontier", "EnglishTown", "My-Universe-Picture")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()

    apps = ROOT / "web-apps"
    for name in BUILT_APPS:
        if not (apps / name / "dist" / "index.html").is_file():
            parser.error(f"Build {name} first with npm run build in web-apps/{name}.")

    with TemporaryDirectory(prefix=".portal-preview-", dir=ROOT) as directory:
        preview = Path(directory)
        for filename in ("index.html", "style.css"):
            copy2(ROOT / filename, preview)
        for section in ("archive", "experiments", "prototypes", "web-apps"):
            target = preview / section
            target.mkdir()
            copy2(ROOT / section / "index.html", target)

        static_preview = preview / STATIC_APP
        static_preview.mkdir()
        copy2(apps / STATIC_APP / "index.html", static_preview)
        copytree(apps / STATIC_APP / "dist", static_preview / "dist")
        for name in BUILT_APPS:
            copytree(apps / name / "dist", preview / name)

        # Only the staged portal points at local builds.
        listing = preview / "web-apps" / "index.html"
        html = listing.read_text(encoding="utf-8")
        for name in (STATIC_APP, *BUILT_APPS):
            html = html.replace(f'href="{PAGES_ORIGIN}/{name}/"', f'href="../{name}/"')
        listing.write_text(html, encoding="utf-8")

        handler = partial(SimpleHTTPRequestHandler, directory=preview)
        with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
            print(f"AI-Web-Lab: http://127.0.0.1:{server.server_port}/", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
