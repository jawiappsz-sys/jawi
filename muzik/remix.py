"""17 remix daripada lagu milik pemilik JawiZ (instrumental): 9 untuk game bab, 8 untuk kuiz, permainan belajar dan nota. Lagu asal TIDAK disimpan dalam repo.
Guna: python3 muzik/remix.py <folder lagu-1.wav..lagu-7.wav> <folder keluaran> [game ...]
Setiap remix: ambil dua bahagian 8 bar, tukar laju dan nada, susun semula, kemudian tambah dram, bes dan melodi baharu yang ikut kod lagu itu."""
from enjin import *
import sys
# 1 playful-learning-groove, 2 tek-tek-launch, 3 warm-welcome, 4 a-vs-b-groove, 5 gemi-app-showcase, 6 lets-learn-something-useful, 7 bright-clever
# bpm asal dan masa satu ketukan pertama bar (saat)
SUMBER = {1: (102.55, 63.341), 2: (132.0, 16.796), 3: (109.10, 18.576), 4: (99.05, 87.970), 5: (116.0, 93.657), 6: (116.0, 35.300), 7: (103.5, 23.664)}
MAJ, MIN = (0, 2, 4, 5, 7, 9, 11), (0, 2, 3, 5, 7, 8, 10)
class Remix(Lagu):
    def __init__(s, folder, no, nada, mula, tangga, susun=None, ayun=0, lo=0, hi=16000):
        """nada: separuh nada; laju berubah sekali. mula: saat permulaan setiap bahagian 8 bar"""
        bpm, satu = SUMBER[no]; q = 2 ** (nada / 12); s.asal = baca(f"{folder}/lagu-{no}.wav"); bar0 = 240 / bpm
        mula = [satu + round((m - satu) / bar0) * bar0 for m in mula]
        super().__init__(bpm * q, 8 * len(mula), 4, 4, ayun); s.tangga = [(tangga[0] + nada + i) % 12 for i in tangga[1]]
        susun = susun or list(range(s.bar)); x = np.zeros((s.N, 2)); L = s.N / s.bar; pra = .012
        for b, dari in enumerate(susun):
            t0 = mula[dari // 8] + (dari % 8) * bar0
            n = int(L + pra * SR); i0 = int(round(b * L - pra * SR)); k = np.arange(n) * q + (t0 - pra * q) * SR
            y = np.stack([np.interp(k, np.arange(len(s.asal)), s.asal[:, c]) for c in (0, 1)], 1); f = int(pra * SR); w = np.ones(n); w[:f] = np.sin(np.linspace(0, np.pi / 2, f)) ** 2; w[-f:] = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
            j = (i0 + np.arange(n)) % s.N; x[j] += y * w[:, None]
        x /= np.sqrt((x ** 2).mean()) / .11; s.kroma(x)
        for c in (0, 1): x[:, c] = tapis(x[:, c], lo, hi)
        s.trek["asal"] = x
    def kroma(s, x):
        """nada paling kuat setiap separuh bar -> bunyi tambahan sentiasa sepadan dengan lagu"""
        s.kod = []; s.akar = []; n = s.N // (s.bar * 2); a = x.mean(1); f = np.fft.rfftfreq(n, 1 / SR); W = np.hanning(n)
        for h in range(s.bar * 2):
            M = np.abs(np.fft.rfft(a[h * n:(h + 1) * n] * W)); C = np.zeros(12); B = np.zeros(12)
            for lo, hi, T in ((180, 1600, C), (45, 180, B)):
                k = (f > lo) & (f < hi); np.add.at(T, np.round(69 + 12 * np.log2(f[k] / 440)).astype(int) % 12, M[k] ** 1.5 if T is B else M[k])
            C /= C.sum(); B /= B.sum(); luar = [i for i in range(12) if i not in s.tangga]; C[luar] = 0; B[luar] = 0
            tiga = lambda r: [t for t in (r, *[(r + z) % 12 for z in (3, 4) if (r + z) % 12 in s.tangga][:1], *[(r + z) % 12 for z in (7,) if (r + z) % 12 in s.tangga])]
            r = max(s.tangga, key=lambda r: C[tiga(r)].sum() * (3 / len(tiga(r))) + .5 * C[r] + .45 * B[r]); s.akar.append(r); s.kod.append(tiga(r))
    def v(s, h, pusat): return dekat(s.kod[h], pusat)
    def bes(s, corak, alat="bes", v=.6, d=1.6):
        """corak 8 langkah setiap separuh bar: 0 akar, 5 kuint, 8 oktaf, . senyap"""
        for h, a in enumerate(s.akar):
            m = 36 + a if a < 6 else 24 + a; k = corak[(h * 8) % len(corak):][:8]
            for i, c in enumerate(k):
                if c != ".": s.not_("bes", alat, m + {"0": 0, "5": 7 if (a + 7) % 12 in s.kod[h] else 0, "8": 12}[c], h * 8 + i, d, v)
    def arp(s, bus, alat, pusat, corak, v=.2, d=1.5, pan=.35, bar=None):
        """corak: angka indeks nada kod, naik melebihi oktaf"""
        for h in range(s.bar * 2):
            if bar and h // 2 not in bar: continue
            n = s.v(h, pusat); k = corak[(h * 8) % len(corak):][:8]
            for i, c in enumerate(k):
                if c != ".": j = int(c); s.not_(bus, alat, n[j % len(n)] + 12 * (j // len(n)), h * 8 + i, d, v, pan * (-1) ** i)
    def petik(s, bus, alat, pusat, corak, v=.2, d=1.2, pan=-.3, bar=None):
        for h in range(s.bar * 2):
            if bar and h // 2 not in bar: continue
            for i, c in enumerate(corak[(h * 8) % len(corak):][:8]):
                if c != ".": [s.not_(bus, alat, m, h * 8 + i, d, v * (1 if c == "x" else .6), pan) for m in s.v(h, pusat)]
    def gagap(s, bar, ketuk=3, bahagi=4):
        """ulang serpihan pendek pada hujung bar, gaya DJ"""
        x = s.trek["asal"]; L = s.N / s.bar; a = int((bar + ketuk / 4) * L); n = int(L * (4 - ketuk) / 4 / bahagi); p = x[a:a + n].copy(); w = np.minimum(1, np.minimum(np.arange(n), n - 1 - np.arange(n)) / 200)[:, None]
        for i in range(bahagi): x[a + i * n:a + (i + 1) * n] = p * w * (.75 + .25 * i / bahagi)
    def naik(s, bar, v=.12):
        n = int(s.N / s.bar); t = np.linspace(0, 1, n); z = tapis(putih(n), 1500, 9000) * t ** 2.5; s.taruh("naik", hujung(z, .01, .03), bar * n / SR, v)

def gelembung(F):  # Letus Gelembung: gelembung, kalimba dan rentak lembut
    s = Remix(F, 1, 2, [25.896, 63.341], (0, MAJ), lo=110); s.bes("0..0..8.0..5..0.", v=.7)
    s.arp("arp", "kalimba", 76, "0.2.1.3.2.4.3.1.", .2); s.dram(range(16), kick="x...x...x...x...", tepuk="....o.......o...", shaker="o-o-o-o-o-o-o-o-", conga2="...o..o....o..o.")
    r = np.random.default_rng(2)
    for _ in range(34): f = r.uniform(420, 1100); t = masa(.08); s.taruh("buih", hujung(np.sin(2 * np.pi * (f * t + 4200 * t * t)) * np.exp(-t / .026)), int(r.integers(0, s.bar * 8)) * 2 * s.lg, .14, r.uniform(-.9, .9))
    s.gagap(7); s.gagap(15); s.pam("asal", .35); s.fx("arp", .3, .25); s.fx("buih", .4, .2); return s.campur(dram=.5, asal=.8, arp=.9)
def kilat(F):  # Rimau Kilat: laju, dram pecah
    s = Remix(F, 2, 2, [11.341, 22.25], (10, MAJ), lo=120); s.bes("0.0.8.0.0.0.8.8.", "besgergaji", .5)
    s.arp("arp", "cip2", 72, "0123210201232101", .13, 1); s.dram(range(16), kick4="x.....x...x.....", snare="....x..o.o..x...", hat="o.--o.--o.--o.--", tepuk="....o.......o...")
    s.dram((7, 15), snare="........x.x.xxxx"); s.gagap(3, 3, 2); s.gagap(7, 2, 8); s.gagap(15, 2, 8); s.naik(7); s.naik(15); s.pam("asal", .3); s.fx("arp", .12, .2); return s.campur(dram=.62, asal=.85, arp=.85)
def kebun(F):  # Kebun Jawi: ukulele dan kompang ringan di laman
    s = Remix(F, 3, 1, [7.578, 20.776], (2, MAJ), lo=95); s.bes("0.....5.0...5...", "besakustik", .6, 3)
    s.petik("uku", "ukulele", 69, "x..x.xx.", .2); s.arp("arp", "marimba", 74, "0...2.1...3.2...", .24, 1.5, .4)
    s.dram(range(16), dung="x.....x.....x...", tak="....o..o....o.oo", shaker="o-o-o-o-o-o-o-o-", kayu="..o...o...o..o..")
    s.gagap(15, 3, 2); s.fx("uku", .15); s.fx("arp", .25, .12); return s.campur(dram=.55, asal=.8, uku=.95)
def pinball(F):  # Pinball Rimau: disko arked
    s = Remix(F, 4, 3, [87.970, 34.664], (11, MIN), lo=130); s.bes("0.8.0.8.0.8.0.8.", "besgergaji", .45)
    s.arp("arp", "cip2", 76, "0.12.3.20.12.4.3", .15, 1); s.petik("stab", "pluk", 66, "..x...x...x..x..", .2)
    s.dram(range(16), kick4="x...x...x...x...", tepuk="....x.......x...", hatbuka="..o...o...o...o.", kayu="x..x..x...x.x...")
    s.arp("loceng", "loceng", 84, "0.......2.......", .1, 2, .6, range(4, 8)); s.gagap(3, 3, 4); s.gagap(7, 2, 8); s.gagap(11, 3, 4); s.gagap(15, 2, 8); s.naik(15, .08)
    s.pam("asal", .4); s.fx("arp", .15, .22); s.fx("stab", .2); return s.campur(dram=.55, asal=.82)
def turbo(F):  # Turbo Rimau: breakbeat litar lumba
    s = Remix(F, 5, 3, [58.6, 91.588], (10, MAJ), lo=130); s.bes("0..0..0.8..0.0..", "besgergaji", .55)
    s.arp("arp", "pluk", 74, "0213021402130241", .15, 1); s.dram(range(16), kick="x..x......x.....", snare="....x..o.o..x..o", hat="o-o-o-o-o-o-o-o-", simbal="x...............")
    s.dram((3, 7, 11, 15), snare="..........x.xxxx", tom="........x.x.....")
    s.gagap(7, 2, 8); s.gagap(15, 2, 8); s.naik(7); s.naik(15); s.pam("asal", .3); s.fx("arp", .2, .25); return s.campur(dram=.6, asal=.85)
def terbang(F):  # Terbang Hamzah: ringan di awan
    s = Remix(F, 6, 2, [18.749, 35.300], (0, MAJ), lo=170); s.bes("0.......0.....5.", v=.6, d=5)
    for h in range(32): [s.not_("pad", "padlembut", m, h * 8, 7.8, .13, .2 * (-1) ** h) for m in s.v(h, 67)]
    s.arp("arp", "loceng", 79, "0..2..1.3..2..1.", .13, 2, .6); s.dram(range(16), kicklembut="x...x...x...x...", hat="..o...o...o...o.", shaker="o-.-o-.-o-.-o-.-", rim="....o.......o..o")
    s.naik(7, .07); s.naik(15, .07); s.pam("asal", .3); s.pam("pad", .5); s.fx("arp", .5, .35); s.fx("pad", .4); return s.campur(dram=.5, asal=.75, pad=1.1)
def teka(F):  # Teka Ejaan: lo-fi untuk berfikir
    s = Remix(F, 1, -3, [72.706, 96.117], (0, MAJ), ayun=0, lo=90, hi=3600); s.bes("0.....0...5.....", v=.65, d=4)
    s.petik("kunci", "rhodes", 64, "x......o........", .2, 6); s.arp("arp", "kotak", 79, "....2.......1...", .13, 2, .5)
    s.dram(range(16), kicklembut="x......x..x.....", rim="....x.......x...", hat="o.-.o.-.o.-.o.--")
    r = np.random.default_rng(8)
    for _ in range(260): s.taruh("piring", hujung(putih(60) * .2, .0003, .0006), r.random() * s.N / SR, .12 * r.random(), r.uniform(-.6, .6))
    s.fx("kunci", .25); s.fx("arp", .5, .3); s.fx("asal", .08); return s.campur(dram=.6, asal=.85)
def kad(F):  # Kad Kembar: kotak muzik tenang
    s = Remix(F, 5, -2, [122.622 + 33 * 60 / 29, 122.622 + 33 * 60 / 29], (10, MAJ), [0, 1, 2, 3, 4, 5, 6, 7, 4, 5, 0, 1, 6, 7, 2, 3], lo=100, hi=7000); s.bes("0.......0...5...", v=.55, d=5)
    s.arp("arp", "kotak", 81, "0.2.1.2.3.2.1.2.", .17, 2, .4); s.petik("pizz", "pizz", 65, "..x...x.", .26, 1.5, -.3)
    s.dram(range(16), kicklembut="x.......x.......", berus2="..o...o...o...oo", jentik="....o.......o...")
    s.fx("arp", .4, .25); s.fx("pizz", .2); s.fx("dram", .1); return s.campur(dram=.55, asal=.75)
def bola(F):  # Bola Rimau: house ceria
    s = Remix(F, 7, 3, [9.751, 32.944], (9, MAJ), lo=130); s.bes("..0...0...0.8.0.", "bes", .75)
    s.petik("piano", "piano", 65, "x..x..x...x..x..", .2, 1.4); s.arp("arp", "pluk", 77, "0.1.2.3.2.1.3.2.", .13, 1, .5, range(8, 16))
    s.dram(range(16), kick4="x...x...x...x...", tepuk="....x.......x...", hatbuka="..o...o...o...o.", shaker="o-o-o-o-o-o-o-o-", conga="......o.......o.", conga2="...o......o.....")
    s.gagap(7, 2, 8); s.gagap(15, 3, 4); s.naik(7, .08); s.pam("asal", .4); s.pam("piano", .3); s.fx("piano", .18); s.fx("arp", .25, .25); return s.campur(dram=.55, asal=.82)
# ---------- kuiz, permainan belajar dan nota: lebih ringan supaya soalan mudah dibaca ----------
def kuiz1(F):  # Kuiz Jawi 1: pentas kuiz ceria
    s = Remix(F, 1, 1, [44.6, 7.2], (0, MAJ), lo=100, hi=9000); s.bes("0...0...5...0...", "besakustik", .6, 3)
    s.petik("pizz", "pizz", 66, "x..o..x...x.o...", .24, 1.5); s.arp("arp", "vibra", 76, "0.....2...1.....", .16, 3, .4)
    s.dram(range(16), kicklembut="x.......x.x.....", jentik="....x.......x...", shaker="-.o.-.o.-.o.-.o.", kayu="x...........o...")
    s.gagap(15, 3, 2); s.pam("asal", .2); s.fx("pizz", .2); s.fx("arp", .4, .25); return s.campur(dram=.45, asal=.8)
def kuiz2(F):  # Kuiz Jawi 2: detik jam, marimba dan bes berjalan
    s = Remix(F, 5, -1, [25.4, 157.8], (10, MAJ), lo=110, hi=9000); s.bes("0..5..0.8...5...", "besakustik", .6, 2.5)
    s.arp("arp", "marimba", 74, "0..1..2...1.3...", .22, 1.5, .4); s.petik("kunci", "rhodes", 63, "x.......x.......", .13, 6)
    s.dram(range(16), kicklembut="x.....x...x.....", rim="....o.......o...", kayu="x...x...x...x...", kayu2="..-...-...-...-.", hat="..-...-...-...-.")
    s.gagap(7, 3, 2); s.pam("asal", .2); s.fx("arp", .25, .2); s.fx("kunci", .2); return s.campur(dram=.45, asal=.78)
def kuiz3(F):  # Kuiz Jawi 3: funk santai
    s = Remix(F, 4, 0, [15.4, 54.1], (11, MIN), lo=110, hi=9000); s.bes("0..0....5..0..8.", "bes", .6)
    s.petik("organ", "organ", 65, "..x...x...x..o..", .13, 1.2); s.arp("arp", "kalimba", 77, "2...1...0...1.2.", .2, 2, .4)
    s.dram(range(16), kicklembut="x.....x.x.......", jentik="....x.......x...", hat="o.-.o.-.o.-.o.-.", conga2="......o......o..")
    s.gagap(15, 3, 2); s.pam("asal", .25); s.fx("organ", .2); s.fx("arp", .3, .25); return s.campur(dram=.48, asal=.8)
def cari(F):  # Cari Planet: terapung di angkasa
    s = Remix(F, 6, -2, [35.3, 1.8], (0, MAJ), lo=160, hi=6500); s.bes("0.......0.......", v=.55, d=7)
    for h in range(32): [s.not_("pad", "padlembut", m, h * 8, 7.8, .15, .3 * (-1) ** h) for m in s.v(h, 66)]
    s.arp("arp", "vibra", 78, "0...2...1...3...", .16, 4, .7); s.arp("kelip", "loceng", 88, "..........2.....", .07, 2, .8)
    s.dram(range(16), kicklembut="x.......x.......", shaker="..o...o...o...o.", rim="............o...")
    s.pam("pad", .3); s.fx("arp", .6, .4); s.fx("kelip", .8, .45); s.fx("pad", .4); s.fx("asal", .15); return s.campur(dram=.42, asal=.7, pad=1.1)
def padan(F):  # Padan Bintang: loncat ringan, pizzicato dan loceng
    s = Remix(F, 7, -1, [32.944, 9.751], (9, MAJ), lo=110, hi=9000); s.bes("0...5...0...5...", "besakustik", .6, 2.5)
    s.petik("pizz", "pizz", 66, "..x...x...x...x.", .26, 1.2); s.arp("arp", "kotak", 80, "0...1.2...3.1...", .15, 2, .5)
    s.dram(range(16), kicklembut="x...x...x...x...", jentik="....o.......o...", berus2="..o...o...o...o.", kayu="......o.........")
    s.gagap(7, 3, 2); s.pam("asal", .2); s.fx("pizz", .18); s.fx("arp", .4, .25); return s.campur(dram=.45, asal=.78)
def susun(F):  # Susun Huruf: blok kayu dan marimba, satu demi satu
    s = Remix(F, 3, -2, [20.776, 7.578], (2, MAJ), lo=95, hi=8000); s.bes("0.......5...0...", "besakustik", .6, 4)
    s.arp("arp", "marimba", 73, "0.1.2...1.2.3...", .24, 1.5, .4); s.petik("uku", "ukulele", 67, "....x.......x.o.", .16)
    s.dram(range(16), kicklembut="x.......x.......", kayu="x..o..x...o.x...", kayu2="....o.......o..o", shaker="-.-.-.-.-.-.-.-.")
    s.fx("arp", .25, .15); s.fx("uku", .2); return s.campur(dram=.45, asal=.75)
def tekap(F):  # Tekap Jawi: tenang untuk menulis perlahan
    s = Remix(F, 5, -4, [192.97, 209.52], (10, MAJ), lo=90, hi=4200); s.bes("0...............", v=.5, d=12)
    for h in range(32): [s.not_("pad", "padlembut", m, h * 8, 7.8, .12, .2 * (-1) ** h) for m in s.v(h, 65)]
    s.arp("arp", "kalimba", 76, "0.....2.....1...", .2, 3, .4); s.dram(range(16), kicklembut="x...............", berus2="....o.......o...")
    s.fx("arp", .45, .3); s.fx("pad", .4); s.fx("asal", .12); return s.campur(dram=.4, asal=.75)
def notajawi(F):  # Nota: lo-fi perlahan untuk membaca
    s = Remix(F, 6, -4, [18.749, 35.3], (0, MAJ), lo=90, hi=2800); s.bes("0.........5.....", v=.5, d=7)
    s.petik("kunci", "rhodes", 62, "x...............", .17, 13); s.arp("arp", "kotak", 78, "......2.......1.", .09, 3, .5)
    s.dram(range(16), kicklembut="x.........x.....", rim="........o.......", hat="..-...-...-...-.")
    s.fx("kunci", .3); s.fx("arp", .5, .3); s.fx("asal", .1); return s.campur(dram=.4, asal=.8)
REMIX = {"gelembung-jawi": gelembung, "kilat-jawi": kilat, "kebun-jawi": kebun, "pinball-jawi": pinball, "turbo-jawi": turbo, "terbang-hamzah": terbang, "teka-jawi": teka, "kad-kembar": kad, "bola-jawi": bola,
    "kuiz-1": kuiz1, "kuiz-2": kuiz2, "kuiz-3": kuiz3, "cari-planet": cari, "padan-bintang": padan, "susun-huruf": susun, "tekap-jawi": tekap, "nota-jawi": notajawi}
if __name__ == "__main__":
    import multiprocessing as mp
    F, keluar = sys.argv[1:3]; pilih = sys.argv[3:] or list(REMIX)
    def buat(k): m = REMIX[k](F); simpan(f"{keluar}/{k}.wav", m); return k, round(len(m) / SR, 2)
    with mp.get_context("fork").Pool(4) as p:
        for r in p.imap_unordered(buat, pilih): print(*r)
