"""Sound clean-up for the recordings: cut the silence, soften pops and sharp s sounds, and find pops that are left."""
import numpy as np
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.signal import butter, sosfiltfilt


def trim(w, sr):
    """Cuts the silence before and after a take."""
    k = int(sr * .02)
    e = np.convolve(np.abs(w), np.ones(k) / k, "same")
    i = np.where(e > .006)[0]
    return w[max(0, i[0] - int(sr * .05)):i[-1] + int(sr * .12)] if len(i) else w


def env(y, sr, ms):
    n = max(1, int(sr * ms / 1000))
    return np.sqrt(np.convolve(y * y, np.ones(n) / n, "same")) + 1e-7


def db(v):
    return 20 * np.log10(v)


def duck(over_db, sr, ratio, most, hold, smooth):
    """How much to turn down, already in place before the loud moment starts."""
    g = np.minimum(np.maximum(over_db, 0) * ratio, most)
    g = maximum_filter1d(g, int(sr * hold / 1000))
    return 10 ** (-gaussian_filter1d(g, sr * smooth / 1000) / 20)


def soften(x, sr):
    """A pop filter after the fact: thumps, clicks and sharp s sounds are turned down only while they happen."""
    def low(hz):
        return butter(2, hz, "low", fs=sr, output="sos")

    x = sosfiltfilt(butter(2, 75, "high", fs=sr, output="sos"), x)
    lo = sosfiltfilt(low(170), x)
    rest = x - lo
    mid = env(sosfiltfilt(butter(2, [250, 3500], "band", fs=sr, output="sos"), x), sr, 25)
    ref = np.percentile(mid, 75)
    # 1. low thump: louder than the voice above it, or simply too loud
    limit = np.minimum(np.maximum(mid * .60, ref * .12), ref * .62)
    y = lo * duck(db(env(lo, sr, 18) / limit), sr, .9, 18, 14, 7) + rest
    # 2. sharp starts: a jump in level within a few milliseconds
    fast, slow = env(y, sr, 3), env(y, sr, 60)
    y = y * duck(db(fast / np.maximum(slow * 1.9, ref * .7)), sr, .75, 7, 5, 1.5)
    # 3. hiss: only the part above 4.5 kHz
    body = sosfiltfilt(low(4500), y)
    hi = y - body
    y = body + hi * duck(db(env(hi, sr, 8) / (ref * .30)), sr, .7, 10, 8, 4)
    return y - .12 * (y - sosfiltfilt(butter(1, 6500, "low", fs=sr, output="sos"), y))


def pops(x, sr):
    """Seconds where a low thump is louder than the voice."""
    n = int(sr * .02)

    def level(y):
        return np.sqrt(np.convolve(y ** 2, np.ones(n) / n, "same"))[::n // 2] + 1e-9

    lo = level(sosfiltfilt(butter(4, 120, "low", fs=sr, output="sos"), x))
    mid = level(sosfiltfilt(butter(4, [200, 4000], "band", fs=sr, output="sos"), x))
    loud = (lo > mid * 1.2) & (lo > np.percentile(mid, 80) * .35)
    return [round(i * .01, 1) for i in np.flatnonzero(np.diff(loud.astype(int)) == 1)]
