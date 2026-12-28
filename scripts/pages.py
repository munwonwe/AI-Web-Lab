"""Compatibility entry point for the Node.js integrated Pages builder."""
import argparse
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SITE_PATH = "/AI-Web-Lab/"


def build_pages(output: Path):
    subprocess.run(
        ["node", str(ROOT / "scripts" / "build-pages.mjs"), "--output", str(output.resolve())],
        check=True,
        cwd=ROOT,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    build_pages(args.output)


if __name__ == "__main__":
    main()
