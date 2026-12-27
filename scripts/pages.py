"""Build the static GitHub Pages site from the five independent projects."""

import argparse
import json
import os
from pathlib import Path
import re
from shutil import copy2, copytree
import subprocess
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
SITE_PATH = "/AI-Web-Lab/"
STATIC_APP = "business-toolbox"
VITE_APPS = ("hwaro-samjung", "Frontier", "EnglishTown", "My-Universe-Picture")
FORMER_PROJECTS = "|".join(map(re.escape, (STATIC_APP, *VITE_APPS)))
FORMER_DESTINATION = re.compile(
    rf"//(?:munwonwe\.github\.io/|(?:github\.com|codeload\.github\.com|"
    rf"raw\.githubusercontent\.com)/munwonwe/|api\.github\.com/repos/munwonwe/)"
    rf"(?:{FORMER_PROJECTS})(?=$|[/?#.'\"\s])",
    re.IGNORECASE,
)
WEB_FILES = {".html", ".css", ".js", ".mjs", ".json", ".svg", ".webmanifest"}


def build_pages(output: Path):
    if output.exists():
        raise FileExistsError(f"Choose a new output directory: {output}")
    output.parent.mkdir(parents=True, exist_ok=True)

    with TemporaryDirectory(prefix=".pages-build-", dir=output.parent) as temp:
        site = Path(temp) / "site"
        site.mkdir()
        for filename in ("index.html", "style.css", "404.html"):
            copy2(ROOT / filename, site)
        for section in ("archive", "experiments", "prototypes", "web-apps"):
            (site / section).mkdir()
            copy2(ROOT / section / "index.html", site / section)

        static_app = ROOT / "web-apps" / STATIC_APP
        static_output = site / STATIC_APP
        static_output.mkdir()
        copy2(static_app / "index.html", static_output)
        copytree(static_app / "dist", static_output / "dist")

        for name in VITE_APPS:
            base = f"{SITE_PATH}{name}/"
            options = ["--outDir", str(site / name)]
            env = os.environ.copy()
            if name == "hwaro-samjung":
                env["HWARO_SITE_BASE"] = base
            else:
                options += ["--base", base]
            subprocess.run(
                ["npm", "run", "build", "--", *options],
                check=True,
                cwd=ROOT / "web-apps" / name,
                env=env,
            )

        # Pages at a project subpath cannot serve the browser's implicit /favicon.ico.
        for document in site.rglob("*.html"):
            html = document.read_text(encoding="utf-8")
            if 'rel="icon"' not in html and '</head>' in html:
                document.write_text(
                    html.replace('</head>', '<link rel="icon" href="data:,"></head>', 1),
                    encoding="utf-8",
                )

        for asset in site.rglob("*"):
            if asset.is_file() and asset.suffix in WEB_FILES:
                if FORMER_DESTINATION.search(asset.read_text(encoding="utf-8")):
                    raise ValueError(f"Former project URL in {asset.relative_to(site)}")

        revision = subprocess.check_output(
            ["git", "rev-parse", "HEAD"], cwd=ROOT, text=True
        ).strip()
        (site / "version.json").write_text(json.dumps({"revision": revision}) + "\n")
        (site / ".nojekyll").touch()
        site.rename(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    build_pages(args.output.resolve())


if __name__ == "__main__":
    main()
