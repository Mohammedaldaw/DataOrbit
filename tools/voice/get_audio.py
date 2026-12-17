"""Downloads the recorded narration from a GitHub Release and unpacks it into audio/.

    python tools/voice/get_audio.py              # the latest release
    python tools/voice/get_audio.py --tag v1.2.0 # a specific release

The recordings (hundreds of MB of generated audio) are not stored in git. Without them every lesson still
works with captions; with them the lessons play with the narrator's voice. Windows without Python:
tools/voice/get-audio.ps1 does the same. Standard library only.
"""
import argparse
import json
import pathlib
import shutil
import sys
import tempfile
import urllib.request
import zipfile

REPO = "Mohammedaldaw/DataOrbit"
ASSET = "dataorbit-audio-en.zip"
AUDIO = pathlib.Path(__file__).resolve().parents[2] / "audio"


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "dataorbit-get-audio", "Accept": "application/vnd.github+json"}))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--tag", default="latest")
    args = parser.parse_args()

    api = f"https://api.github.com/repos/{REPO}/releases/" + ("latest" if args.tag == "latest" else f"tags/{args.tag}")
    try:
        release = json.load(get(api))
    except Exception as e:
        print(f"Could not read the release ({e}). Lessons still work with captions.")
        return 1
    asset = next((a for a in release.get("assets", []) if a["name"] == ASSET), None)
    if not asset:
        print(f"Release {release.get('tag_name')} has no {ASSET} yet. Lessons still work with captions.")
        return 1

    size_mb = asset["size"] / 1024 / 1024
    print(f"Downloading {ASSET} from {release['tag_name']} ({size_mb:.0f} MB)...")
    with tempfile.TemporaryDirectory() as tmp:
        zip_path = pathlib.Path(tmp) / ASSET
        with get(asset["browser_download_url"]) as resp, open(zip_path, "wb") as out:
            shutil.copyfileobj(resp, out, length=1024 * 1024)
        with zipfile.ZipFile(zip_path) as z:
            for name in z.namelist():   # refuse paths that would land outside audio/
                target = (AUDIO / name).resolve()
                if not str(target).startswith(str(AUDIO.resolve())):
                    print(f"Refusing unsafe path in the zip: {name}")
                    return 1
            z.extractall(AUDIO)
    print(f"Done: narration unpacked into {AUDIO / 'en'}. Reload the site to hear it.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
