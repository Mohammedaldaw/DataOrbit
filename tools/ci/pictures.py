"""One small picture of every lesson, for the preview on the Learn page: js/lessons/pictures/<lesson id>.webp.

    python tools/ci/pictures.py                     # all lessons, about half a minute
    python tools/ci/pictures.py --lessons cdc,kafka # only these

Run it after changing the board of a lesson, look at the picture, and commit it with the board. The picture is the one the
lesson shows before you press play. tools/ci/rules.py checks that every lesson has one and that no picture is left over.
"""
import argparse
import base64
import sys

from playwright.sync_api import sync_playwright

from check import BASE, ROOT, start_server

OUT = ROOT / "js/lessons/pictures"
DRAW = """() => {
  const from = document.querySelector('.stage canvas'), to = document.createElement('canvas');
  to.width = 640; to.height = Math.round(640 * from.height / from.width);
  const pen = to.getContext('2d');
  pen.fillStyle = getComputedStyle(document.querySelector('.stage')).backgroundColor; pen.fillRect(0, 0, to.width, to.height);
  pen.imageSmoothingQuality = 'high'; pen.drawImage(from, 0, 0, to.width, to.height);
  return to.toDataURL('image/webp', .8).split(',')[1];
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lessons", default="", help="comma-separated lesson ids; all of them if left out")
    wanted = [x for x in parser.parse_args().lessons.split(",") if x]
    OUT.mkdir(exist_ok=True)
    server = start_server()
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_page(viewport={"width": 1366, "height": 1000}, reduced_motion="reduce")
            page.goto(f"{BASE}/#/")
            ids = page.evaluate("DE_LESSONS.map(l => l.id)")
            unknown = [x for x in wanted if x not in ids]
            if unknown:
                print(f"No such lesson: {', '.join(unknown)}")
                return 1
            for lid in wanted or ids:
                page.evaluate("id => { location.hash = '#/lesson/' + id; }", lid)
                page.wait_for_selector(".stage canvas")
                page.wait_for_function("document.fonts.status === 'loaded'")
                page.wait_for_timeout(350)
                (OUT / f"{lid}.webp").write_bytes(base64.b64decode(page.evaluate(DRAW)))
    finally:
        server.shutdown()
    print(f"{len(wanted or ids)} pictures in {OUT.relative_to(ROOT).as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
