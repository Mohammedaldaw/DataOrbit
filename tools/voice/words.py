"""Reads a lesson's script, and finds when each word is said in a recording.

A script (<work folder>/text/<lesson>.txt) has one line per step, with the words of the narration and four marks:
  {n}  before the word where moment n of the step starts
  ~.9  a pause, in seconds (they are scaled by PAUSE in record.py)
  |    start a new take here
"""
import difflib
import re

SAY = {   # how a word is said, when that differs from how it is written
    "OLTP": "O L T P", "OLAP": "Oh-lap", "SQL": "sequel", "ACID": "acid", "MVCC": "M V C C", "ETL": "E T L",
    "ELT": "E L T", "CDC": "C D C", "API": "A P I", "DAG": "dag", "MCP": "M C P", "MPP": "M P P", "RAG": "rag",
    "LSM": "L S M", "CAP": "cap", "HNSW": "H N S W", "IVF": "I V F", "KV": "K V", "AI": "A I", "ID": "I D",
    "dbt": "D B T", "LoRA": "Lora", "IBM": "I B M", "IMS": "I M S", "RLHF": "R L H F", "DPO": "D P O",
    "RUH": "R U H", "LM": "L M", "WHERE": "where",
}


def load(path):
    """One entry per step: words, moments, pauses {word index: seconds} and takes [(first word, spoken text)]."""
    steps = []
    for line in path.read_text(encoding="utf-8").strip().split("\n"):
        words, moments, pauses, takes = [], [], {}, [[0, []]]
        for k in line.split():
            if k == "|":
                takes.append([len(words), []])
                continue
            if k[0] == "~":
                pauses[len(words)] = float(k[1:])
                continue
            mark = re.match(r"\{(\d+)\}", k)
            if mark:
                assert int(mark[1]) == len(moments), f"{path.name}: {k} is out of order in: {line}"
                moments.append(len(words))
                k = k[mark.end():]
            words.append(k)
            takes[-1][1].append(re.sub(r"[A-Za-z]+", lambda x: SAY.get(x[0], x[0]), k))
        steps.append({"words": words, "moments": moments, "pauses": pauses, "takes": [(a, " ".join(b)) for a, b in takes]})
    return steps


ONE = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
       "seventeen eighteen nineteen").split()
TEN = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
ORDINAL = {"1st": "first", "2nd": "second", "3rd": "third", "21st": "twenty first"}


def number(n):
    if n < 20:
        return [ONE[n]]
    if n < 100:
        return [TEN[n // 10]] + ([ONE[n % 10]] if n % 10 else [])
    if n < 1000:
        return [ONE[n // 100], "hundred"] + (number(n % 100) if n % 100 else [])
    for d, w in ((10 ** 9, "billion"), (10 ** 6, "million"), (1000, "thousand")):
        if n >= d:
            return number(n // d) + [w] + (number(n % d) if n % d else [])


def as_said(token, expected):
    """A heard token as spoken words: "2:05" is "two oh five". Of several readings, the one the script has."""
    t = token.lower().strip(".,?!:;\"$%()")
    percent = ["percent"] if "%" in token else []
    if t in ORDINAL:
        return ORDINAL[t].split()
    if re.fullmatch(r"\d+\.\d+", t):
        a, b = t.split(".")
        return number(int(a)) + ["point"] + [ONE[int(c)] for c in b]
    if re.fullmatch(r"\d+:\d\d", t):
        a, b = t.split(":")
        return number(int(a)) + (["oh"] if b[0] == "0" and b != "00" else []) + (number(int(b)) if b != "00" else [])
    d = t.replace(",", "")
    if d.isdigit():
        ways = [number(int(d)), [ONE[int(x)] for x in d], ["oh" if x == "0" else ONE[int(x)] for x in d]]
        if len(d) == 4:
            ways.append(number(int(d[:2])) + (["oh"] if d[2] == "0" else []) + number(int(d[2:])))
        return next((x for x in ways if " ".join(x) in expected), ways[0]) + percent
    return re.sub(r"[^a-z0-9']", " ", t.replace("-", " ")).split()


def heard_words(raw, expected):
    """[(word, index in raw)]"""
    return [(w, i) for i, t in enumerate(raw) for w in as_said(t, expected)]


def likeness(a, b):
    """0 to 1, letters only, so "Duck D B" is "DuckDB". Money words are left out."""
    a, b = ("".join(w.replace("'", "") for w in x if w not in ("dollars", "dollar")).replace("sequel", "sql").replace("ohlap", "olap")
            for x in (a, b))
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()


def word_times(script, heard, end):
    """When each word of the script starts. heard is [(word, seconds)]; words that were not matched are spread between."""
    a = [re.sub(r"[^a-z0-9']", "", w.lower()) for w in script]
    b = heard_words([w for w, _ in heard], " ".join(a))
    hit = [None] * len(a)
    for k in difflib.SequenceMatcher(None, a, [w for w, _ in b], autojunk=False).get_matching_blocks():
        for q in range(k.size):
            hit[k.a + q] = (heard[b[k.b + q][1]][1], b[k.b + q][1])
    out = [None if x is None else x[0] for x in hit]
    for i in range(1, len(out)):   # words that came out of one number share its start
        if hit[i] and hit[i - 1] and hit[i][1] == hit[i - 1][1]:
            out[i] = None
    known = [(-1, 0.0)] + [(i, x) for i, x in enumerate(out) if x is not None] + [(len(a), end)]
    for i in range(len(out)):
        if out[i] is None:
            p = [k for k in known if k[0] < i][-1]
            n = next(k for k in known if k[0] > i)
            out[i] = p[1] + (n[1] - p[1]) * (i - p[0]) / (n[0] - p[0])
    for i in range(1, len(out)):
        out[i] = max(out[i], out[i - 1])
    return out
