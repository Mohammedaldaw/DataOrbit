"""Records the voice of a lesson. Maintainer only, and only when the maintainer says "generate".

    python tools/voice/record.py script <lesson>...    writes the script from the lesson's narration, to add pauses to
    python tools/voice/record.py plan <lesson>...      guesses the word times, so the lesson plays with captions
    python tools/voice/record.py say <lesson>...       records every take three times (needs a graphics card)
    python tools/voice/record.py build <lesson>...     listens to the takes, keeps the best, times every word, cleans the sound
    python tools/voice/record.py install <lesson>...   puts the recording in audio/en/ and its times in audio/boards.js

The work happens outside the repository, in ../tts-lab/lesson-voice (or DATAORBIT_VOICE): text/ holds the scripts, takes/ the
recorded takes and out/ the results. Run it with that lab's Python (chatterbox, transformers, torchaudio, librosa, soundfile,
scipy), with ffmpeg on the PATH. The Arabic captions follow the English ones: python tools/ci/captions.py says what to update.
"""
import argparse
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import time
import warnings

import words as W

warnings.filterwarnings("ignore")
ROOT = pathlib.Path(__file__).resolve().parents[2]
LAB = ROOT.parent / "tts-lab"
WORK = pathlib.Path(os.environ.get("DATAORBIT_VOICE", LAB / "lesson-voice"))
NARRATOR = LAB / "narrator.wav"   # a few seconds of the narrator
BOARDS = ROOT / "audio/boards.js"
RATE = 24000
PAUSE = .6    # scales every ~ in the scripts
GAP = .5      # between two steps
START, END = .4, 2.6


def take_name(text):
    return hashlib.md5(text.encode()).hexdigest()[:8]


def entry(boards, lesson):
    return re.search(r"^'" + re.escape(lesson) + r"': (\{.*?\})(,?)(\r?)$", boards, re.M)


def script(lessons):
    story = "\n".join(f.read_text(encoding="utf-8") for f in (ROOT / "js/lessons/story").glob("*.js"))
    (WORK / "text").mkdir(parents=True, exist_ok=True)
    for lesson in lessons:
        path = WORK / f"text/{lesson}.txt"
        if path.exists():
            print(f"{lesson}: there is a script already, {path}")
            continue
        found = re.findall(r"^  '" + re.escape(lesson) + r"': \[\n(.*?)\n  \]", story, re.M | re.S)
        assert found, f"{lesson}: no narration in js/lessons/story/"
        steps = re.findall(r"en: `(.*?)`", found[-1], re.S)
        path.write_text("".join("{0}" + " ~.45 ".join(re.split(r"(?<=[.?!]) ", s)) + " ~.9\n" for s in steps), encoding="utf-8")
        print(f"{lesson}: {path}")


def say(lessons):
    import numpy as np
    import torch
    from chatterbox.tts import ChatterboxTTS

    from sound import trim
    (WORK / "takes").mkdir(parents=True, exist_ok=True)
    start = time.time()
    model = ChatterboxTTS.from_pretrained(device="cuda")
    model.prepare_conditionals(str(NARRATOR), exaggeration=.7)
    for lesson in lessons:
        for a, step in enumerate(W.load(WORK / f"text/{lesson}.txt")):
            for b, (_, text) in enumerate(step["takes"]):
                for seed in (1, 2, 3):
                    path = WORK / f"takes/{take_name(text)}-{seed}.npy"
                    if not path.exists():
                        torch.manual_seed(seed * 100 + a * 10 + b)
                        wave = model.generate(text, exaggeration=.7, cfg_weight=.3).squeeze(0).cpu().numpy()
                        np.save(path, trim(wave, model.sr))
        print(f"{lesson}: recorded, {time.time() - start:.0f} s", flush=True)


class Listener:
    """Speech to text, remembered per take in heard.json."""

    def __init__(self):
        self.path = WORK / "heard.json"
        self.seen = json.loads(self.path.read_text()) if self.path.exists() else {}
        self.model = None

    def hear(self, name, x):
        """[text, [(word, seconds)], how much the melody moves]"""
        if name not in self.seen:
            import librosa
            import numpy as np
            import torch
            import torchaudio
            if self.model is None:
                from transformers import pipeline
                self.model = pipeline("automatic-speech-recognition", "openai/whisper-large-v3-turbo", torch_dtype=torch.float16,
                                      device="cuda", model_kwargs={"attn_implementation": "eager"})

            def at(rate):
                return torchaudio.functional.resample(torch.tensor(x), RATE, rate).numpy()
            r = self.model({"raw": at(16000), "sampling_rate": 16000}, return_timestamps="word", generate_kwargs={"language": "en"})
            pitch, voiced, _ = librosa.pyin(at(12000), fmin=65, fmax=350, sr=12000, frame_length=1024, hop_length=256)
            pitch = pitch[voiced & ~np.isnan(pitch)]
            self.seen[name] = [r["text"], [(c["text"].strip().replace("$", ""), c["timestamp"][0] or 0) for c in r["chunks"]],
                               float((12 * np.log2(pitch / np.median(pitch))).std())]
        return self.seen[name]

    def save(self):
        self.path.write_text(json.dumps(self.seen))


def best_take(listener, text, script_words):
    """The take that says the right words, with a lively melody and a calm pace: (wave, word times, how close the words are, text)."""
    import numpy as np
    want = re.sub(r"[^a-z0-9' ]", "", " ".join(script_words).lower().replace("-", " ")).split()
    best = None
    for path in sorted((WORK / "takes").glob(f"{take_name(text)}-*.npy")):
        x = np.load(path)
        heard = listener.hear(path.name, x)
        got = [w for w, _ in W.heard_words(heard[0].replace("-", " ").replace("$", "").split(), " ".join(want))]
        close = W.likeness(want, got)
        pace = len(text.split()) / (len(x) / RATE)
        score = (min(close, .99), -abs(heard[2] - 3.6) - 3 * max(0, pace - 3.45) - 3 * max(0, 2.5 - pace))
        if best is None or score > best[0]:
            best = (score, x, heard, close)
    assert best, f"no take of: {text}"
    _, x, heard, close = best
    times = W.word_times(script_words, [tuple(z) for z in heard[1]], len(x) / RATE)
    x = np.clip(x * (.11 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))), -.97, .97).astype(np.float32)
    return x, times, close, heard[0]


def quiet(x, a, b):
    """The quietest moment between two words, where a pause can go."""
    import numpy as np
    k = int(.03 * RATE)
    i, j = max(0, int(a * RATE)), min(len(x) - k, int(b * RATE))
    if j <= i:
        return max(0, min(len(x), int(b * RATE)))
    return i + int(np.convolve(x[i:j + k] ** 2, np.ones(k), "valid").argmin()) + k // 2


def make(lesson, listener=None):
    """The times of a lesson, and its sound when there is a listener. Without one the times are a guess."""
    if listener:
        import numpy as np

        def silence(s):
            return np.zeros(int(s * RATE), np.float32)
        wave = [silence(START)]
    t, q, spoken, captions, unsure = START, [], [], [], []
    for i, step in enumerate(W.load(WORK / f"text/{lesson}.txt")):
        words, takes, at = step["words"], step["takes"], []
        if i:
            t += GAP
            if listener:
                wave.append(silence(GAP))
        for k, (a, text) in enumerate(takes):
            b = takes[k + 1][0] if k + 1 < len(takes) else len(words)
            pauses = {x - a: v * PAUSE for x, v in step["pauses"].items() if a < x <= b}
            if listener:
                x, times, close, heard = best_take(listener, text, words[a:b])
                length = len(x) / RATE
                if close < .985:
                    unsure.append(f"  step {i + 1}, {close:.3f}\n    want {text}\n    got  {heard.strip()}")
            else:
                times, length = [j * .32 for j in range(b - a)], (b - a) * .32
            moved, cut = list(times), 0
            for j in sorted(pauses):
                if listener:
                    z = quiet(x, times[j - 1] + .12, times[j] + .04) if j < b - a else len(x)
                    wave += [x[cut:z], silence(pauses[j])]
                    cut = z
                for m in range(j, b - a):
                    moved[m] += pauses[j]
            if listener:
                wave.append(x[cut:])
            at += [t + m for m in moved]
            t += length + sum(pauses.values())
            if k < len(takes) - 1 and b not in step["pauses"]:
                t += .3
                if listener:
                    wave.append(silence(.3))
        q.append([round(at[m], 2) for m in step["moments"]])
        spoken.append([[re.sub("[^a-z]", "", x.lower()), round(m, 2)] for x, m in zip(words, at)])
        a = 0
        for k, x in enumerate(words):
            if x[-1] in ".?!":
                captions.append([round(at[a], 2), " ".join(words[a:k + 1])])
                a = k + 1
    t += END
    voice = {"q": q, "w": spoken, "cap": captions, "d": round(t, 2)}
    if not listener:
        return voice, None, unsure
    wave.append(silence(END))
    wave = np.concatenate(wave)
    assert abs(len(wave) / RATE - t) < .1, (len(wave) / RATE, t)
    return voice, wave, unsure


def put_times(lesson, voice):
    boards = BOARDS.read_bytes().decode("utf-8")
    line = f"'{lesson}': " + json.dumps(voice, separators=(",", ":"), ensure_ascii=False)
    old = entry(boards, lesson)
    if old:
        boards = boards[:old.start()] + line + old[2] + old[3] + boards[old.end():]
    else:
        end = boards.rindex("}")
        boards = boards[:end].rstrip().rstrip(",") + ",\n" + line + "\n" + boards[end:]
    BOARDS.write_bytes(boards.encode("utf-8"))


def plan(lessons):
    for lesson in lessons:
        voice = make(lesson)[0]
        put_times(lesson, {**voice, "est": 1})
        print(f"{lesson}: about {voice['d']:.0f} s, with captions until it is recorded")


def build(lessons):
    import soundfile

    from sound import pops, soften
    (WORK / "out").mkdir(parents=True, exist_ok=True)
    listener = Listener()
    for lesson in lessons:
        voice, wave, unsure = make(lesson, listener)
        (WORK / f"out/{lesson}.json").write_text(json.dumps(voice), encoding="utf-8")
        wave = soften(wave, RATE)
        clean = WORK / f"out/{lesson}.wav"
        soundfile.write(clean, wave * min(1, .97 / abs(wave).max()), RATE)
        subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", str(clean), "-af", "loudnorm=I=-16:TP=-1.5:LRA=7",
                        "-ar", "44100", "-b:a", "96k", str(WORK / f"out/{lesson}.mp3")], check=True)
        print(f"{lesson}: {voice['d']} s, pops at {pops(wave, RATE) or 'none'}")
        if unsure:
            print("  listen to these, the words may be wrong:\n" + "\n".join(unsure), flush=True)
    listener.save()


def install(lessons):
    for lesson in lessons:
        voice = json.loads((WORK / f"out/{lesson}.json").read_text(encoding="utf-8"))
        old = entry(BOARDS.read_text(encoding="utf-8"), lesson)
        if old:   # the picture and the Arabic captions were made for these words
            now = json.loads(old[1])
            assert [c[1] for c in now["cap"]] == [c[1] for c in voice["cap"]], f"{lesson}: the captions changed, run plan first"
            assert [len(x) for x in now["q"]] == [len(x) for x in voice["q"]], f"{lesson}: the moments changed, run plan first"
        times = [w[1] for step in voice["w"] for w in step]
        assert times == sorted(times), f"{lesson}: word times go backwards"
        folder = ROOT / f"audio/en/{lesson}"
        folder.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(WORK / f"out/{lesson}.mp3", folder / "lesson.mp3")
        put_times(lesson, voice)
        print(f"{lesson}: installed, {voice['d']} s")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = {f.__name__: f for f in (script, plan, say, build, install)}
    parser.add_argument("command", choices=commands)
    parser.add_argument("lessons", nargs="+")
    args = parser.parse_args()
    commands[args.command](args.lessons)
