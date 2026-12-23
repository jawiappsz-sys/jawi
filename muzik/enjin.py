"""Enjin muzik JawiZ: alat muzik sintesis, dram, gema dan penyimpanan. Hanya perlu numpy.
Semua bunyi ditambah secara melingkar (indeks modulo panjang lagu), jadi lagu berulang tanpa sambungan."""
import numpy as np, wave
SR = 44100
rng = np.random.default_rng(7)
NAMA = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
NAMA.update({"Db": 1, "Eb": 3, "Gb": 6, "Ab": 8, "Bb": 10})
def midi(n):
    if not isinstance(n, str): return n
    k = 2 if n[1] in "#b" else 1
    return 12 * (int(n[k:]) + 1) + NAMA[n[:k]]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
KOD = {"": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "maj7": (0, 4, 7, 11), "m7": (0, 3, 7, 10), "6": (0, 4, 7, 9), "9": (0, 4, 10, 14), "m9": (0, 3, 10, 14), "sus": (0, 5, 7), "dim": (0, 3, 6), "maj9": (0, 4, 11, 14)}
def kod(s, asas=48):
    """'Am7' -> (nota akar pertama pada atau di atas asas, senarai nota)"""
    k = 2 if len(s) > 1 and s[1] in "#b" else 1
    a = asas + (NAMA[s[:k]] - asas) % 12
    return a, [a + i for i in KOD[s[k:]]]
def dekat(nota, pusat):
    """susun kod di sekitar satu nada supaya pertukaran kod halus"""
    return sorted(pusat + ((n - pusat + 6) % 12) - 6 for n in nota)

# ---------- alat muzik ----------
def masa(d): return np.arange(int(d * SR)) / SR
def hujung(x, a=.003, r=.02):
    n, m = max(1, int(a * SR)), max(1, int(r * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) if len(x) >= m else 1; return x
def aditif(f, d, bahagian, a=.003, r=.02):
    """bahagian: (nisbah, kuat, luput saat)"""
    t = masa(d); x = np.zeros(len(t))
    for q, k, l in bahagian:
        if f * q < 17000: x += k * np.sin(2 * np.pi * f * q * t + q) * np.exp(-t / l)
    return hujung(x, a, r)
def petik(f, d, terang=1., luput=.9, titik=.18, r=.05):
    l = luput * (220 / f) ** .35
    return aditif(f, max(d, .25), [(h * (1 + .00012 * h * h), np.sin(np.pi * h * titik) / h ** (1.15 / terang), l / (1 + .33 * h)) for h in range(1, 15)], .002, r) * .9
def getar(t, dalam=.004, laju=5.2, lewat=.18): return dalam * np.clip((t - lewat) / .25, 0, 1) * np.sin(2 * np.pi * laju * t) / laju
def tahan(f, d, harm, a=.02, r=.06, vib=.004, laju=5.2, detune=(0,)):
    t = masa(d + r); x = np.zeros(len(t))
    for c in detune:
        fq = f * 2 ** (c / 1200); p = 2 * np.pi * fq * (t + getar(t, vib, laju))
        for h, k in harm:
            if fq * h < 15000: x += k * np.sin(h * p + h * 1.3 + c)
    return hujung(x / len(detune), a, r)
gergaji = lambda f, c, n=40: [(h, 1 / h * np.exp(-h * f / c)) for h in range(1, n)]
petak = lambda f, c, n=40: [(h, 1 / h * np.exp(-h * f / c)) for h in range(1, n, 2)]
denyut = lambda f, w=.25, c=9000: [(h, np.sin(np.pi * h * w) / h * 1.2 * np.exp(-h * f / c)) for h in range(1, 40)]
def putih(n): return rng.standard_normal(n)
def tapis(x, lo=0, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 6) / np.sqrt(1 + (f / hi) ** 6), len(x))
def cerah(x, f0=1300, db=4.5, bawah=-3.5):
    """pembesar suara telefon kecil: kurangkan dengung bawah, naikkan kejelasan"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = (f / f0) ** 2 / (1 + (f / f0) ** 2); r = 1 / (1 + (f / 110) ** 2)
    return np.fft.irfft(X * 10 ** ((db * g + bawah * r) / 20), len(x))
ALAT = {
    "gitar": lambda f, d: petik(f, d, 1, 1.0), "ukulele": lambda f, d: petik(f, min(d, .7), 1.05, .42, .3),
    "banjo": lambda f, d: petik(f, min(d, .5), 1.5, .28, .09), "nilon": lambda f, d: petik(f, d, .8, .9, .3),
    "twang": lambda f, d: petik(f, d, 1.35, 1.1, .1) * (1 + .25 * np.sin(2 * np.pi * 6 * masa(max(d, .25)))),
    "pizz": lambda f, d: aditif(f, .32, [(1, 1, .11), (2, .5, .08), (3, .25, .05), (4, .12, .03), (5, .06, .02)]),
    "marimba": lambda f, d: aditif(f, .7, [(1, 1, .24), (3.93, .22, .07), (9.2, .08, .02)]),
    "kalimba": lambda f, d: aditif(f, 1.1, [(1, 1, .42), (2.01, .1, .2), (5.8, .14, .05), (8.9, .05, .03)]),
    "kotak": lambda f, d: aditif(f, 1.8, [(1, .8, .75), (2, .16, .4), (3.01, .22, .25), (5.42, .1, .09)]),
    "loceng": lambda f, d: aditif(f, 2.2, [(1, .8, .9), (2, .35, .6), (2.76, .25, .35), (5.4, .12, .14)]),
    "vibra": lambda f, d: aditif(f, max(d, .9) + .3, [(1, 1, .9), (4, .2, .25), (10, .05, .04)]) * (1 + .22 * np.sin(2 * np.pi * 5.4 * masa(max(d, .9) + .3))),
    "bonang": lambda f, d: aditif(f, 1.0, [(1, 1, .34), (1.52, .28, .2), (2.68, .22, .14), (3.8, .1, .07)]),
    "gong": lambda f, d: aditif(f, 3.4, [(1, 1, 1.5), (1.005, .8, 1.4), (1.52, .4, .8), (2.1, .3, .7), (2.9, .16, .35)], .02),
    "besi": lambda f, d: aditif(f, .9, [(1, 1, .3), (2, .6, .26), (3, .22, .16), (4.02, .14, .1)]),  # steelpan
    "rhodes": lambda f, d: aditif(f, d + .25, [(1, 1, 1.3), (2, .22, .7), (3, .06, .4), (7, .07, .05)], .004, .2),
    "piano": lambda f, d: aditif(f, max(d, .3) + .2, [(h, .9 / h ** 1.35, 1.2 * (220 / f) ** .4 / (1 + .3 * h)) for h in range(1, 12)], .002, .15),
    "seruling": lambda f, d: tahan(f, d, [(1, 1), (2, .18), (3, .1), (4, .03)], .05, .09, .006, 5) + .035 * hujung(tapis(putih(len(masa(d + .09))), f, f * 3), .03, .09),
    "siul": lambda f, d: tahan(f, d, [(1, 1), (2, .05)], .05, .09, .009, 5.6) + .02 * hujung(tapis(putih(len(masa(d + .09))), f * .8, f * 1.6), .03, .09),
    "akordion": lambda f, d: tahan(f, d, [(h, .8 / h ** .95 * np.exp(-h * f / 5200)) for h in range(1, 22)], .025, .06, .001, 5, (-7, 6)) * .62,
    "harmonika": lambda f, d: tahan(f, d, [(1, .8), (2, .6), (3, .5), (4, .3), (5, .22), (6, .12), (7, .08)], .04, .08, .006, 5.4, (0, 5)) * .5,
    "klarinet": lambda f, d: tahan(f, d, [(1, 1), (3, .42), (5, .16), (7, .07), (2, .06)], .035, .06, .003) * .75,
    "tiup": lambda f, d: tahan(f, d, gergaji(f, 2600), .03, .07, .003, 5, (-5, 4)) * .6,
    "organ": lambda f, d: tahan(f, d, [(1, .7), (2, .5), (3, .3), (4, .2), (6, .08)], .006, .03, 0) * .5,
    "cip": lambda f, d: tahan(f, d, denyut(f, .25), .003, .02, .003, 6) * np.exp(-masa(d + .02) / .5) * .55,
    "cip2": lambda f, d: tahan(f, d, denyut(f, .5), .002, .015, 0) * np.exp(-masa(d + .015) / .14) * .5,
    "segitiga": lambda f, d: tahan(f, d, [(h, (1 if h % 4 == 1 else -1) / h ** 2) for h in range(1, 14, 2)], .003, .02, 0),
    "lead": lambda f, d: tahan(f, d, gergaji(f, 3800), .015, .09, .005, 5.4, (-8, 7)) * .55,
    "pluk": lambda f, d: aditif(f, max(.3, d), [(h, .8 / h, .3 / (1 + .5 * h)) for h in range(1, 18)]) * .75,
    "pad": lambda f, d: tahan(f, d, gergaji(f, 1500, 18), .35, .5, .002, 4, (-9, 0, 8)) * .5,
    "padlembut": lambda f, d: tahan(f, d, [(1, 1), (2, .3), (3, .12)], .4, .5, .002, 4, (-6, 5)) * .6,
    "bes": lambda f, d: tahan(f, d, [(1, 1), (2, .45), (3, .18), (4, .08)], .006, .04, 0) * np.exp(-masa(d + .04) / .7),
    "besakustik": lambda f, d: aditif(f, max(d, .2) + .1, [(1, 1, .5), (2, .55, .3), (3, .25, .16), (4, .12, .1), (5, .06, .06)], .004, .08),
    "besgergaji": lambda f, d: tahan(f, d, gergaji(f, 700, 26), .004, .03, 0, 5, (-4, 4)) * np.exp(-masa(d + .03) / .5) * .95,
}
_ingat = {}
def nota(alat, m, d):
    k = (alat, m, round(d, 3))
    if k not in _ingat: _ingat[k] = ALAT[alat](hz(m), d)
    return _ingat[k]

# ---------- dram ----------
def _kick(f0=150, f1=48, l=.13, d=.32):
    t = masa(d); return hujung(np.sin(2 * np.pi * (f1 * t + (f0 - f1) * .028 * (1 - np.exp(-t / .028)))) * np.exp(-t / l), .001, .02)
def _bising(d, l, lo, hi=16000): t = masa(d); return hujung(tapis(putih(len(t)), lo, hi) * np.exp(-t / l), .001, .01)
def _tepuk():
    x = np.zeros(int(.25 * SR)); b = _bising(.2, .05, 900, 5000)
    for k in (0, .011, .022): i = int(k * SR); x[i:i + len(b)] += b
    return x * .6
DRAM = {
    "kick": _kick(), "kicklembut": _kick(110, 46, .11), "kick4": _kick(190, 50, .16, .36),
    "snare": .8 * _bising(.22, .06, 1200, 9000) + .5 * np.pad(_kick(240, 180, .05, .12), (0, int(.22 * SR) - int(.12 * SR))),
    "berus": .7 * _bising(.18, .05, 2500, 9000), "berus2": .35 * _bising(.1, .022, 3500, 10000),
    "hat": .5 * _bising(.06, .014, 7500), "hatbuka": .45 * _bising(.26, .08, 7000), "shaker": .4 * hujung(_bising(.09, .03, 5000, 12000), .02, .02),
    "tepuk": _tepuk(), "rim": aditif(1700, .07, [(1, .6, .012), (1.51, .4, .01), (.33, .5, .02)], .0005),
    "kayu": aditif(880, .12, [(1, 1, .03), (2.7, .3, .012)], .0005), "kayu2": aditif(620, .12, [(1, 1, .035), (2.7, .3, .012)], .0005),
    "dung": .95 * aditif(98, .5, [(1, 1, .16), (1.59, .4, .08), (2.3, .2, .05)], .001),  # kompang
    "tak": .55 * _bising(.09, .018, 1500, 7000) + .5 * aditif(420, .09, [(1, 1, .025), (1.6, .5, .02)], .0005),
    "conga": aditif(200, .32, [(1, 1, .1), (1.5, .25, .05), (2.2, .2, .03)], .001), "conga2": aditif(290, .26, [(1, 1, .07), (1.6, .3, .04)], .001),
    "tom": _kick(200, 92, .17, .4), "tom2": _kick(280, 135, .14, .35), "simbal": .4 * _bising(1.3, .42, 5000), "jentik": .7 * _bising(.09, .012, 1600, 4200) + .4 * aditif(1500, .09, [(1, 1, .01)], .0005),
    "cip-s": .5 * _bising(.12, .04, 1000, 8000), "cip-h": .3 * _bising(.03, .008, 6000), "chuf": .5 * hujung(_bising(.13, .04, 500, 3500), .012, .02),
    "titis": aditif(1500, .1, [(1, 1, .02), (.62, .5, .03)], .001),
}

# ---------- lagu ----------
class Lagu:
    """bpm, bar, ketukan setiap bar, langkah setiap ketukan (4 = perenambelasan, 3 = ayun)"""
    def __init__(s, bpm, bar, ketuk=4, langkah=4, ayun=0):
        s.bpm, s.bar, s.sb, s.ayun = bpm, bar, ketuk * langkah, ayun
        s.lg = 60 / bpm / langkah; s.N = round(bar * s.sb * s.lg * SR); s.trek = {}
    def saat(s, st): i = int(np.floor(st)); return (st + (s.ayun if i % 2 else 0)) * s.lg
    def bus(s, n): return s.trek.setdefault(n, np.zeros((s.N, 2)))
    def taruh(s, bus, x, t, v=1., pan=0.):
        b = s.bus(bus); i = int(round(t * SR)) % s.N; L, R = np.cos((pan + 1) * np.pi / 4) * 1.414 * v, np.sin((pan + 1) * np.pi / 4) * 1.414 * v
        while len(x):
            n = min(len(x), s.N - i); b[i:i + n, 0] += x[:n] * L; b[i:i + n, 1] += x[:n] * R; x = x[n:]; i = 0
    def not_(s, bus, alat, m, st, pj, v=.5, pan=0., manusia=.004):
        s.taruh(bus, nota(alat, midi(m), pj * s.lg), s.saat(st) + abs(rng.normal(0, manusia)), v * (1 + rng.normal(0, .05)), pan)
    def melodi(s, bus, alat, teks, mula=0, v=.5, pan=0., tran=0, pj=.92):
        """'E5:2 r:2 | G5:4' ; garis tegak hanya untuk mata, tetapi panjang bar disemak"""
        st = mula * s.sb
        for i, b in enumerate(teks.split("|")):
            a = st
            for tk in b.split():
                n, d = tk.split(":"); d = float(d)
                if n != "r":
                    for m in n.split("+"): s.not_(bus, alat, midi(m) + tran, st, d * pj, v, pan)
                st += d
            assert abs(st - a - s.sb) < 1e-6, (alat, i, b, st - a)
    def dram(s, bar, **corak):
        """corak: aksara x kuat, o sederhana, . senyap; satu aksara satu langkah"""
        for n, c in corak.items():
            n = n.replace("_", "-"); c = c.replace(" ", ""); assert len(c) % s.sb == 0, (n, len(c), s.sb)
            for b in bar:
                k = c[(b * s.sb) % len(c):][:s.sb]
                for i, h in enumerate(k):
                    if h != ".": s.taruh("dram", DRAM[n], s.saat(b * s.sb + i) + abs(rng.normal(0, .0015)), {"x": .8, "o": .5, "-": .25}[h] * (1 + rng.normal(0, .07)), {"hat": .25, "shaker": -.3, "rim": .3, "kayu": .4, "kayu2": -.4, "conga": -.25, "conga2": .25, "tak": .2, "hatbuka": .25}.get(n, 0))
    def fx(s, bus, gema=0., lengah=0., langkah=3, saiz=1.4, balas=.38):
        """gema bilik dan lengah ikut tempo, kedua-duanya melingkar"""
        x = s.bus(bus); y = x.copy()
        if lengah:
            d = int(langkah * s.lg * SR); e = x.copy(); k = lengah
            for _ in range(5): e = np.roll(e, d, 0)[:, ::-1]; y += e * k; k *= balas
        if gema:
            n = min(int(saiz * SR), s.N); t = np.arange(n) / SR; ir = np.zeros((s.N, 2)); r = np.random.default_rng(3)
            for c in (0, 1): z = r.standard_normal(n) * np.exp(-t / (saiz / 5)); z[:int(.012 * SR)] = 0; ir[:n, c] = tapis(z, 250, 6000) / np.sqrt((z ** 2).sum())
            y += gema * np.fft.irfft(np.fft.rfft(x, axis=0) * np.fft.rfft(ir, axis=0), s.N, 0)
        s.trek[bus] = y
    def pam(s, bus, dalam=.5, tiap=4, luput=.16):
        """ruang untuk dentuman: kuat turun pada setiap ketukan kemudian naik semula"""
        t = (np.arange(s.N) / SR) % (tiap * s.lg); s.bus(bus); s.trek[bus] *= (1 - dalam * np.exp(-t / luput))[:, None]
    def campur(s, **kuat):
        m = np.zeros((s.N, 2))
        for n, x in s.trek.items(): m += x * kuat.get(n, 1) * (.62 if n in ("bes", "tuba") else 1)
        for c in (0, 1): m[:, c] = cerah(tapis(m[:, c], 45, 15500))
        m /= np.sqrt((m ** 2).mean()) / .11; m = np.tanh(m * 1.05) / 1.05; return m
SISI = .15  # saat tambahan di kedua-dua hujung: ruang untuk lengah pengekod AAC, main balik menggelung di tengahnya
def simpan(p, m):
    n = int(SISI * SR); m = np.concatenate([m[-n:], m, m[:n]]); m = m / max(1, np.abs(m).max() / .95)
    w = wave.open(p, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype("<i2").tobytes()); w.close()
def baca(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64).reshape(-1, 2) / 32768
