"""Word timings for cue marks (committee decision D3).

Reads a jobs file [{id, i, h, text, wav}], runs faster-whisper (large-v3-turbo, already cached in tts-lab/hf)
with word timestamps on each clip, then maps the recognised words onto the script's own words:
matched words take Whisper's start time, unmatched ones are interpolated between their neighbours.
Writes {id: {i: {h, t: [start seconds per script word]}}} to the output JSON, merging with what is there.

Usage: python align_words.py jobs.json out.json
"""
import difflib
import json
import re
import sys

from faster_whisper import WhisperModel

norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())


def script_times(script_words, rec):
    """rec: [(word, start, end)] from Whisper. Returns one start time per script word."""
    a = [norm(w) for w in script_words]
    b = [norm(w) for w, _, _ in rec]
    t = [None] * len(a)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            t[blk.a + k] = rec[blk.b + k][1]
    end = rec[-1][2] if rec else 0.0
    known = [(k, v) for k, v in enumerate(t) if v is not None]
    if not known:   # nothing matched: spread evenly over the clip
        n = max(1, len(a))
        return [round(end * k / n, 3) for k in range(len(a))]
    for k in range(len(t)):
        if t[k] is not None:
            continue
        prev = next(((j, v) for j, v in reversed(known) if j < k), (-1, 0.0))
        nxt = next(((j, v) for j, v in known if j > k), (len(t), end))
        t[k] = prev[1] + (nxt[1] - prev[1]) * (k - prev[0]) / (nxt[0] - prev[0])
    # keep times monotonic
    for k in range(1, len(t)):
        t[k] = max(t[k], t[k - 1])
    return [round(v, 3) for v in t]


def main(jobs_path, out_path):
    jobs = json.load(open(jobs_path, encoding="utf-8"))
    try:
        out = json.load(open(out_path, encoding="utf-8"))
    except (OSError, ValueError):
        out = {}
    if not jobs:
        print("nothing to align")
        return
    # CPU int8: this machine has no CUDA 12 runtime for ctranslate2, and CPU is fast enough for short clips.
    model = WhisperModel("mobiuslabsgmbh/faster-whisper-large-v3-turbo", device="cpu", compute_type="int8")
    for j in jobs:
        try:
            segs, _ = model.transcribe(j["wav"], language="en", word_timestamps=True, beam_size=5,
                                       initial_prompt=j["text"][:400], vad_filter=False)
            rec = [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or [])]
            words = j["text"].split()
            out.setdefault(j["id"], {})[str(j["i"])] = {"h": j["h"], "t": script_times(words, rec)}
            matched = sum(1 for w in words if norm(w) in {norm(r[0]) for r in rec})
            print(f"ok {j['id']} #{j['i']} {matched}/{len(words)} words matched", flush=True)
        except Exception as e:  # keep going; that step just falls back to proportional timing
            print(f"error {j['id']} #{j['i']}: {e}", flush=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(out, f, separators=(",", ":"))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
